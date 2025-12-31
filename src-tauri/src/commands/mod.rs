// Tauri commands module

use tauri::State;

use crate::database::*;
use crate::errors::AppError;

/// Application state
pub struct AppState {
    pub connection_manager: SharedConnectionManager,
}

/// Simple greet command for testing
#[tauri::command]
pub fn greet(name: &str) -> String {
    format!("Hello, {}! Welcome to Sequel Bee.", name)
}

/// Test database connection
#[tauri::command]
pub async fn test_connection(
    config: ConnectionConfig,
    state: State<'_, AppState>,
) -> Result<TestConnectionResult, AppError> {
    state
        .connection_manager
        .test_connection(&config)
        .await
}

/// Connect to a database
#[tauri::command]
pub async fn connect(
    config: ConnectionConfig,
    state: State<'_, AppState>,
) -> Result<(), AppError> {
    state
        .connection_manager
        .connect(&config)
        .await
}

/// Disconnect from a database
#[tauri::command]
pub async fn disconnect(connection_id: String, state: State<'_, AppState>) -> Result<(), AppError> {
    state
        .connection_manager
        .disconnect(&connection_id)
        .await
}

/// Check if connected
#[tauri::command]
pub async fn is_connected(connection_id: String, state: State<'_, AppState>) -> Result<bool, AppError> {
    Ok(state.connection_manager.is_connected(&connection_id).await)
}

/// Get list of databases
#[tauri::command]
pub async fn get_databases(
    connection_id: String,
    state: State<'_, AppState>,
) -> Result<Vec<DatabaseInfo>, AppError> {
    state
        .connection_manager
        .get_databases(&connection_id)
        .await
}

/// Get list of tables
#[tauri::command]
pub async fn get_tables(
    connection_id: String,
    database: String,
    state: State<'_, AppState>,
) -> Result<Vec<TableInfo>, AppError> {
    state
        .connection_manager
        .get_tables(&connection_id, &database)
        .await
}

/// Get table structure
#[tauri::command]
pub async fn get_table_structure(
    connection_id: String,
    database: String,
    table: String,
    state: State<'_, AppState>,
) -> Result<TableStructure, AppError> {
    state
        .connection_manager
        .get_table_structure(&connection_id, &database, &table)
        .await
}

/// Execute SQL query
#[tauri::command]
pub async fn execute_query(
    connection_id: String,
    database: String,
    sql: String,
    state: State<'_, AppState>,
) -> Result<QueryResult, AppError> {
    state
        .connection_manager
        .execute_query(&connection_id, &database, &sql)
        .await
}

/// Get table data with pagination and filtering
#[tauri::command]
pub async fn get_table_data(
    connection_id: String,
    database: String,
    table: String,
    options: QueryOptions,
    state: State<'_, AppState>,
) -> Result<TableDataResult, AppError> {
    state
        .connection_manager
        .get_table_data(&connection_id, &database, &table, &options)
        .await
}
