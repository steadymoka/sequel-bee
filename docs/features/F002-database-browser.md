# F002: Database Browser

## Overview

연결된 MySQL 서버의 데이터베이스, 테이블 구조, 데이터를 탐색하는 기능을 제공합니다.

---

## User Stories

| ID     | Story                                                                    |
| ------ | ------------------------------------------------------------------------ |
| US-010 | 사용자로서, 서버의 모든 데이터베이스 목록을 보고 싶다                    |
| US-011 | 사용자로서, 특정 데이터베이스를 선택하여 테이블 목록을 보고 싶다         |
| US-012 | 사용자로서, 테이블의 컬럼 구조(이름, 타입, NULL 허용 등)를 확인하고 싶다 |
| US-013 | 사용자로서, 테이블의 인덱스와 Foreign Key를 확인하고 싶다                |
| US-014 | 사용자로서, 테이블 데이터를 페이지네이션으로 조회하고 싶다               |
| US-015 | 사용자로서, 데이터를 컬럼별로 정렬하고 필터링하고 싶다                   |

---

## UI Components

### DatabaseSelector

현재 데이터베이스를 선택하는 드롭다운

```
┌──────────────────────────────┐
│ 📦 my_database          ▼   │
├──────────────────────────────┤
│   information_schema         │
│   mysql                      │
│ ✓ my_database               │
│   performance_schema         │
│   sys                        │
└──────────────────────────────┘
```

### TableList

테이블 목록 사이드바

```
Tables (24)
├── 📋 users
├── 📋 posts
├── 📋 comments
├── 📋 categories
└── 📋 ...
```

**Features:**

- 테이블 검색/필터
- 테이블 개수 표시
- 새로고침 버튼
- 더블클릭으로 Structure 탭 열기

### TableTabs

선택된 테이블의 상세 정보를 탭으로 표시

```
┌─────────────┬─────────────┬─────────────┐
│  Structure  │  Contents   │   Query     │
└─────────────┴─────────────┴─────────────┘
```

---

## Structure Tab

### Columns View

테이블 컬럼 정보 표시

| Column     | Type            | Nullable | Default           | Extra          |
| ---------- | --------------- | -------- | ----------------- | -------------- |
| id         | bigint unsigned | NO       | -                 | auto_increment |
| name       | varchar(255)    | NO       | -                 | -              |
| email      | varchar(255)    | NO       | -                 | -              |
| created_at | timestamp       | YES      | CURRENT_TIMESTAMP | -              |

### Indexes View

인덱스 정보 표시

| Name      | Type  | Columns | Unique |
| --------- | ----- | ------- | ------ |
| PRIMARY   | BTREE | id      | YES    |
| idx_email | BTREE | email   | YES    |
| idx_name  | BTREE | name    | NO     |

### Foreign Keys View

Foreign Key 관계 표시

| Name       | Column  | Reference Table | Reference Column | On Delete | On Update |
| ---------- | ------- | --------------- | ---------------- | --------- | --------- |
| fk_user_id | user_id | users           | id               | CASCADE   | CASCADE   |

---

## Contents Tab

### DataGrid

테이블 데이터를 그리드 형태로 표시

**Features:**

- Virtual scrolling (대용량 데이터 최적화)
- 컬럼 리사이즈
- 컬럼 정렬 (클릭)
- 셀 값 복사
- NULL 값 시각적 표시

### Pagination

```
┌─────────────────────────────────────────────────────────┐
│ Showing 1-50 of 12,345 rows    │ ◀ 1 2 3 ... 247 ▶     │
├─────────────────────────────────────────────────────────┤
│ Page size: [50 ▼]              │ Go to page: [___]     │
└─────────────────────────────────────────────────────────┘
```

### Filter Bar

```
┌─────────────────────────────────────────────────────────┐
│ Column: [name ▼]  Operator: [contains ▼]  Value: [___] │
│                                           [+ Add] [Apply]│
└─────────────────────────────────────────────────────────┘
```

**Operators:**

- `=` equals
- `!=` not equals
- `>` greater than
- `<` less than
- `LIKE` contains
- `IS NULL`
- `IS NOT NULL`

---

## Data Models

### Database

```typescript
interface Database {
  name: string
  characterSet: string
  collation: string
  tableCount?: number
}
```

### Table

```typescript
interface Table {
  name: string
  engine: string
  rowCount: number
  dataLength: number
  createTime: Date
  updateTime?: Date
  comment?: string
}
```

### Column

```typescript
interface Column {
  name: string
  type: string
  nullable: boolean
  defaultValue: string | null
  extra: string
  key: 'PRI' | 'UNI' | 'MUL' | ''
  comment?: string
}
```

### Index

```typescript
interface Index {
  name: string
  type: 'BTREE' | 'HASH' | 'FULLTEXT'
  columns: string[]
  unique: boolean
  nullable: boolean
}
```

### ForeignKey

```typescript
interface ForeignKey {
  name: string
  column: string
  referenceTable: string
  referenceColumn: string
  onDelete: 'CASCADE' | 'SET NULL' | 'RESTRICT' | 'NO ACTION'
  onUpdate: 'CASCADE' | 'SET NULL' | 'RESTRICT' | 'NO ACTION'
}
```

---

## Tauri Commands

### get_databases

```rust
#[tauri::command]
async fn get_databases(
    handle: ConnectionHandle,
) -> Result<Vec<Database>, AppError>
```

### get_tables

```rust
#[tauri::command]
async fn get_tables(
    handle: ConnectionHandle,
    database: String,
) -> Result<Vec<Table>, AppError>
```

### get_table_structure

```rust
#[tauri::command]
async fn get_table_structure(
    handle: ConnectionHandle,
    database: String,
    table: String,
) -> Result<TableStructure, AppError>

struct TableStructure {
    columns: Vec<Column>,
    indexes: Vec<Index>,
    foreign_keys: Vec<ForeignKey>,
}
```

### get_table_data

```rust
#[tauri::command]
async fn get_table_data(
    handle: ConnectionHandle,
    database: String,
    table: String,
    options: QueryOptions,
) -> Result<TableData, AppError>

struct QueryOptions {
    page: u32,
    page_size: u32,
    sort_column: Option<String>,
    sort_direction: Option<SortDirection>,
    filters: Vec<Filter>,
}

struct TableData {
    columns: Vec<ColumnInfo>,
    rows: Vec<Vec<Value>>,
    total_count: u64,
    page: u32,
    page_size: u32,
}
```

---

## Performance Considerations

### Lazy Loading

- 데이터베이스 목록: 연결 시 1회 로드
- 테이블 목록: 데이터베이스 선택 시 로드
- 테이블 구조: 테이블 선택 시 로드
- 테이블 데이터: Contents 탭 활성화 시 로드

### Virtual Scrolling

- `@tanstack/react-virtual` 사용
- 화면에 보이는 행만 렌더링
- 대용량 결과셋 성능 최적화

### Schema Caching

- 테이블 구조 정보 메모리 캐싱
- 수동 새로고침 시 캐시 무효화
- TTL: 5분

---

## State Management

```typescript
interface DatabaseBrowserStore {
  // State
  databases: Database[]
  currentDatabase: string | null
  tables: Table[]
  currentTable: string | null
  tableStructure: TableStructure | null
  tableData: TableData | null

  // Query Options
  page: number
  pageSize: number
  sortColumn: string | null
  sortDirection: 'asc' | 'desc'
  filters: Filter[]

  // Loading States
  isLoadingDatabases: boolean
  isLoadingTables: boolean
  isLoadingStructure: boolean
  isLoadingData: boolean

  // Actions
  loadDatabases: () => Promise<void>
  selectDatabase: (name: string) => Promise<void>
  loadTables: () => Promise<void>
  selectTable: (name: string) => Promise<void>
  loadTableStructure: () => Promise<void>
  loadTableData: () => Promise<void>
  setPage: (page: number) => void
  setPageSize: (size: number) => void
  setSort: (column: string, direction: 'asc' | 'desc') => void
  addFilter: (filter: Filter) => void
  removeFilter: (index: number) => void
  refresh: () => Promise<void>
}
```
