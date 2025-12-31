// MySQL connection manager

use sqlx::mysql::{MySqlPool, MySqlPoolOptions, MySqlRow};
use sqlx::Row;
use std::collections::HashMap;
use std::sync::Arc;
use std::time::{Duration, Instant};
use tokio::sync::RwLock;

use super::types::*;
use crate::errors::AppError;

/// Manages active database connections
pub struct ConnectionManager {
    pools: RwLock<HashMap<String, MySqlPool>>,
}

impl ConnectionManager {
    pub fn new() -> Self {
        Self {
            pools: RwLock::new(HashMap::new()),
        }
    }

    /// Connect to a MySQL database
    pub async fn connect(&self, config: &ConnectionConfig) -> Result<(), AppError> {
        let connection_string = self.build_connection_string(config);
        let timeout = config.connection_timeout.unwrap_or(30) as u64;

        let pool = MySqlPoolOptions::new()
            .max_connections(5)
            .acquire_timeout(Duration::from_secs(timeout))
            .connect(&connection_string)
            .await
            .map_err(|e| AppError::ConnectionFailed(e.to_string()))?;

        let connection_id = config
            .id
            .clone()
            .unwrap_or_else(|| uuid::Uuid::new_v4().to_string());
        let mut pools = self.pools.write().await;
        pools.insert(connection_id, pool);

        Ok(())
    }

    /// Test a connection without storing it
    pub async fn test_connection(
        &self,
        config: &ConnectionConfig,
    ) -> Result<TestConnectionResult, AppError> {
        let connection_string = self.build_connection_string(config);
        let start = Instant::now();

        match MySqlPoolOptions::new()
            .max_connections(1)
            .acquire_timeout(Duration::from_secs(10))
            .connect(&connection_string)
            .await
        {
            Ok(pool) => {
                let latency = start.elapsed().as_millis() as u64;

                // Get server version
                let version: Option<String> = sqlx::query_scalar("SELECT VERSION()")
                    .fetch_optional(&pool)
                    .await
                    .ok()
                    .flatten();

                pool.close().await;

                Ok(TestConnectionResult {
                    success: true,
                    message: "Connection successful".to_string(),
                    latency_ms: Some(latency),
                    server_version: version,
                })
            }
            Err(e) => Ok(TestConnectionResult {
                success: false,
                message: e.to_string(),
                latency_ms: None,
                server_version: None,
            }),
        }
    }

    /// Disconnect from a database
    pub async fn disconnect(&self, connection_id: &str) -> Result<(), AppError> {
        let mut pools = self.pools.write().await;
        if let Some(pool) = pools.remove(connection_id) {
            pool.close().await;
        }
        Ok(())
    }

    /// Check if a connection exists
    pub async fn is_connected(&self, connection_id: &str) -> bool {
        let pools = self.pools.read().await;
        pools.contains_key(connection_id)
    }

    /// Get list of databases
    pub async fn get_databases(&self, connection_id: &str) -> Result<Vec<DatabaseInfo>, AppError> {
        let pool = self.get_pool(connection_id).await?;

        let rows = sqlx::query("SHOW DATABASES")
            .fetch_all(&pool)
            .await?;

        let databases = rows
            .iter()
            .map(|row: &MySqlRow| {
                let name: String = row.get(0);
                DatabaseInfo {
                    name,
                    character_set: None,
                    collation: None,
                }
            })
            .collect();

        Ok(databases)
    }

    /// Get list of tables in a database
    pub async fn get_tables(
        &self,
        connection_id: &str,
        database: &str,
    ) -> Result<Vec<TableInfo>, AppError> {
        let pool = self.get_pool(connection_id).await?;

        let query = format!(
            r#"
            SELECT
                TABLE_NAME as name,
                ENGINE as engine,
                TABLE_ROWS as row_count,
                DATA_LENGTH as data_length,
                TABLE_COMMENT as comment
            FROM information_schema.TABLES
            WHERE TABLE_SCHEMA = '{}'
            ORDER BY TABLE_NAME
            "#,
            database
        );

        let rows = sqlx::query(&query).fetch_all(&pool).await?;

        let tables = rows
            .iter()
            .map(|row: &MySqlRow| TableInfo {
                name: row.get("name"),
                engine: row.get("engine"),
                row_count: row.get("row_count"),
                data_length: row.get("data_length"),
                comment: row.get("comment"),
            })
            .collect();

        Ok(tables)
    }

    /// Get table structure (columns, indexes, foreign keys)
    pub async fn get_table_structure(
        &self,
        connection_id: &str,
        database: &str,
        table: &str,
    ) -> Result<TableStructure, AppError> {
        let pool = self.get_pool(connection_id).await?;

        // Get columns
        let columns_query = format!(
            r#"
            SELECT
                COLUMN_NAME as name,
                COLUMN_TYPE as data_type,
                IS_NULLABLE as nullable,
                COLUMN_DEFAULT as default_value,
                EXTRA as extra,
                COLUMN_KEY as `key`,
                COLUMN_COMMENT as comment
            FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = '{}' AND TABLE_NAME = '{}'
            ORDER BY ORDINAL_POSITION
            "#,
            database, table
        );

        let column_rows = sqlx::query(&columns_query).fetch_all(&pool).await?;

        let columns: Vec<ColumnInfo> = column_rows
            .iter()
            .map(|row: &MySqlRow| {
                let nullable: String = row.get("nullable");
                ColumnInfo {
                    name: row.get("name"),
                    data_type: row.get("data_type"),
                    nullable: nullable == "YES",
                    default_value: row.get("default_value"),
                    extra: row.get("extra"),
                    key: row.get("key"),
                    comment: row.get("comment"),
                }
            })
            .collect();

        // Get indexes
        let indexes_query = format!(
            r#"
            SELECT
                INDEX_NAME as name,
                GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) as columns,
                NOT NON_UNIQUE as `unique`,
                INDEX_TYPE as index_type
            FROM information_schema.STATISTICS
            WHERE TABLE_SCHEMA = '{}' AND TABLE_NAME = '{}'
            GROUP BY INDEX_NAME, NON_UNIQUE, INDEX_TYPE
            "#,
            database, table
        );

        let index_rows = sqlx::query(&indexes_query).fetch_all(&pool).await?;

        let indexes: Vec<IndexInfo> = index_rows
            .iter()
            .map(|row: &MySqlRow| {
                let columns_str: String = row.get("columns");
                let unique: i32 = row.get("unique");
                IndexInfo {
                    name: row.get("name"),
                    columns: columns_str.split(',').map(|s| s.to_string()).collect(),
                    unique: unique == 1,
                    index_type: row.get("index_type"),
                }
            })
            .collect();

        // Get foreign keys
        let fk_query = format!(
            r#"
            SELECT
                CONSTRAINT_NAME as name,
                COLUMN_NAME as `column`,
                REFERENCED_TABLE_NAME as reference_table,
                REFERENCED_COLUMN_NAME as reference_column
            FROM information_schema.KEY_COLUMN_USAGE
            WHERE TABLE_SCHEMA = '{}'
                AND TABLE_NAME = '{}'
                AND REFERENCED_TABLE_NAME IS NOT NULL
            "#,
            database, table
        );

        let fk_rows = sqlx::query(&fk_query).fetch_all(&pool).await?;

        let foreign_keys: Vec<ForeignKeyInfo> = fk_rows
            .iter()
            .map(|row: &MySqlRow| ForeignKeyInfo {
                name: row.get("name"),
                column: row.get("column"),
                reference_table: row.get("reference_table"),
                reference_column: row.get("reference_column"),
                on_delete: None,
                on_update: None,
            })
            .collect();

        Ok(TableStructure {
            columns,
            indexes,
            foreign_keys,
        })
    }

    /// Execute a raw SQL query
    pub async fn execute_query(
        &self,
        connection_id: &str,
        database: &str,
        sql: &str,
    ) -> Result<QueryResult, AppError> {
        let pool = self.get_pool(connection_id).await?;

        // Switch to the specified database
        sqlx::query(&format!("USE `{}`", database))
            .execute(&pool)
            .await?;

        let start = Instant::now();

        // Execute the query
        let rows = sqlx::query(sql).fetch_all(&pool).await?;

        let execution_time = start.elapsed().as_millis() as u64;

        // Build result
        let row_count = rows.len() as u64;

        // Extract column info and data
        let (columns, data) = if rows.is_empty() {
            (vec![], vec![])
        } else {
            let cols: Vec<QueryColumn> = rows[0]
                .columns()
                .iter()
                .map(|c| QueryColumn {
                    name: c.name().to_string(),
                    data_type: format!("{:?}", c.type_info()),
                })
                .collect();

            let data: Vec<Vec<serde_json::Value>> = rows
                .iter()
                .map(|row| {
                    (0..row.columns().len())
                        .map(|i| {
                            // Try to get value as different types
                            if let Ok(v) = row.try_get::<Option<String>, _>(i) {
                                v.map(serde_json::Value::String)
                                    .unwrap_or(serde_json::Value::Null)
                            } else if let Ok(v) = row.try_get::<Option<i64>, _>(i) {
                                v.map(|n| serde_json::Value::Number(n.into()))
                                    .unwrap_or(serde_json::Value::Null)
                            } else if let Ok(v) = row.try_get::<Option<f64>, _>(i) {
                                v.and_then(|n| serde_json::Number::from_f64(n))
                                    .map(serde_json::Value::Number)
                                    .unwrap_or(serde_json::Value::Null)
                            } else if let Ok(v) = row.try_get::<Option<bool>, _>(i) {
                                v.map(serde_json::Value::Bool)
                                    .unwrap_or(serde_json::Value::Null)
                            } else {
                                serde_json::Value::Null
                            }
                        })
                        .collect()
                })
                .collect();

            (cols, data)
        };

        Ok(QueryResult {
            columns,
            rows: data,
            row_count,
            affected_rows: 0,
            execution_time_ms: execution_time,
        })
    }

    /// Get table data with pagination and filtering
    pub async fn get_table_data(
        &self,
        connection_id: &str,
        database: &str,
        table: &str,
        options: &QueryOptions,
    ) -> Result<TableDataResult, AppError> {
        let pool = self.get_pool(connection_id).await?;

        // Switch to the specified database
        sqlx::query(&format!("USE `{}`", database))
            .execute(&pool)
            .await?;

        // Build WHERE clause from filters
        let where_clause = self.build_where_clause(&options.filters);

        // Get total count
        let count_sql = format!(
            "SELECT COUNT(*) as count FROM `{}`{}",
            table,
            if where_clause.is_empty() {
                String::new()
            } else {
                format!(" WHERE {}", where_clause)
            }
        );

        let total_count: i64 = sqlx::query_scalar(&count_sql)
            .fetch_one(&pool)
            .await
            .unwrap_or(0);

        // Build ORDER BY clause
        let order_clause = match (&options.sort_column, &options.sort_direction) {
            (Some(col), Some(dir)) => format!(" ORDER BY `{}` {}", col, dir.to_uppercase()),
            (Some(col), None) => format!(" ORDER BY `{}` ASC", col),
            _ => String::new(),
        };

        // Build LIMIT clause
        let offset = (options.page.saturating_sub(1)) * options.page_size;
        let limit_clause = format!(" LIMIT {} OFFSET {}", options.page_size, offset);

        // Build final query
        let sql = format!(
            "SELECT * FROM `{}`{}{}{}",
            table,
            if where_clause.is_empty() {
                String::new()
            } else {
                format!(" WHERE {}", where_clause)
            },
            order_clause,
            limit_clause
        );

        // Execute query
        let rows = sqlx::query(&sql).fetch_all(&pool).await?;

        // Extract column info and data
        let (columns, data) = if rows.is_empty() {
            (vec![], vec![])
        } else {
            let cols: Vec<QueryColumn> = rows[0]
                .columns()
                .iter()
                .map(|c| QueryColumn {
                    name: c.name().to_string(),
                    data_type: format!("{:?}", c.type_info()),
                })
                .collect();

            let data: Vec<Vec<serde_json::Value>> = rows
                .iter()
                .map(|row| {
                    (0..row.columns().len())
                        .map(|i| {
                            if let Ok(v) = row.try_get::<Option<String>, _>(i) {
                                v.map(serde_json::Value::String)
                                    .unwrap_or(serde_json::Value::Null)
                            } else if let Ok(v) = row.try_get::<Option<i64>, _>(i) {
                                v.map(|n| serde_json::Value::Number(n.into()))
                                    .unwrap_or(serde_json::Value::Null)
                            } else if let Ok(v) = row.try_get::<Option<f64>, _>(i) {
                                v.and_then(|n| serde_json::Number::from_f64(n))
                                    .map(serde_json::Value::Number)
                                    .unwrap_or(serde_json::Value::Null)
                            } else if let Ok(v) = row.try_get::<Option<bool>, _>(i) {
                                v.map(serde_json::Value::Bool)
                                    .unwrap_or(serde_json::Value::Null)
                            } else {
                                serde_json::Value::Null
                            }
                        })
                        .collect()
                })
                .collect();

            (cols, data)
        };

        Ok(TableDataResult {
            columns,
            rows: data,
            total_count: total_count as u64,
            page: options.page,
            page_size: options.page_size,
        })
    }

    /// Build WHERE clause from filters
    fn build_where_clause(&self, filters: &[Filter]) -> String {
        if filters.is_empty() {
            return String::new();
        }

        let conditions: Vec<String> = filters
            .iter()
            .filter_map(|f| {
                let col = format!("`{}`", f.column);
                match f.operator.as_str() {
                    "eq" => Some(format!("{} = '{}'", col, f.value.replace('\'', "\\'"))),
                    "neq" => Some(format!("{} != '{}'", col, f.value.replace('\'', "\\'"))),
                    "gt" => Some(format!("{} > '{}'", col, f.value.replace('\'', "\\'"))),
                    "lt" => Some(format!("{} < '{}'", col, f.value.replace('\'', "\\'"))),
                    "gte" => Some(format!("{} >= '{}'", col, f.value.replace('\'', "\\'"))),
                    "lte" => Some(format!("{} <= '{}'", col, f.value.replace('\'', "\\'"))),
                    "like" => Some(format!("{} LIKE '%{}%'", col, f.value.replace('\'', "\\'"))),
                    "is_null" => Some(format!("{} IS NULL", col)),
                    "is_not_null" => Some(format!("{} IS NOT NULL", col)),
                    _ => None,
                }
            })
            .collect();

        conditions.join(" AND ")
    }

    /// Get pool for a connection
    async fn get_pool(&self, connection_id: &str) -> Result<MySqlPool, AppError> {
        let pools = self.pools.read().await;
        pools
            .get(connection_id)
            .cloned()
            .ok_or_else(|| AppError::InvalidConnectionId(connection_id.to_string()))
    }

    /// Build MySQL connection string
    fn build_connection_string(&self, config: &ConnectionConfig) -> String {
        let database = config.database.as_deref().unwrap_or("mysql");
        let password = config.password.as_deref().unwrap_or("");

        // URL encode the password to handle special characters
        let encoded_password = urlencoding::encode(password);

        format!(
            "mysql://{}:{}@{}:{}/{}",
            config.username, encoded_password, config.host, config.port, database
        )
    }
}

impl Default for ConnectionManager {
    fn default() -> Self {
        Self::new()
    }
}

/// Thread-safe wrapper for ConnectionManager
pub type SharedConnectionManager = Arc<ConnectionManager>;

pub fn create_connection_manager() -> SharedConnectionManager {
    Arc::new(ConnectionManager::new())
}
