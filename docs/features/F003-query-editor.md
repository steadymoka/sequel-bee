# F003: Query Editor

## Overview

SQL 쿼리를 작성하고 실행하여 결과를 확인하는 기능을 제공합니다.

---

## User Stories

| ID     | Story                                                                    |
| ------ | ------------------------------------------------------------------------ |
| US-020 | 개발자로서, SQL 구문 하이라이팅이 적용된 에디터에서 쿼리를 작성하고 싶다 |
| US-021 | 개발자로서, 테이블/컬럼명 자동완성으로 빠르게 쿼리를 작성하고 싶다       |
| US-022 | 사용자로서, Cmd+Enter로 쿼리를 실행하고 싶다                             |
| US-023 | 사용자로서, 쿼리 결과를 테이블 형태로 보고 CSV로 내보내고 싶다           |
| US-024 | 사용자로서, 이전에 실행한 쿼리 히스토리를 조회하고 재사용하고 싶다       |
| US-025 | 사용자로서, 여러 쿼리를 탭으로 관리하고 싶다                             |

---

## UI Layout

```
┌─────────────────────────────────────────────────────────┐
│ [Tab 1] [Tab 2] [+ New Tab]                             │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  SELECT * FROM users                                    │
│  WHERE created_at > '2024-01-01'                        │
│  ORDER BY id DESC                                       │
│  LIMIT 100;                                             │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ [▶ Run] [⏹ Stop]                    Executed in 0.023s │
├─────────────────────────────────────────────────────────┤
│ Results (100 rows)                    [Export ▼] [Copy] │
├─────────────────────────────────────────────────────────┤
│ id │ name    │ email              │ created_at         │
│────┼─────────┼────────────────────┼────────────────────│
│ 1  │ John    │ john@example.com   │ 2024-01-15 10:30   │
│ 2  │ Jane    │ jane@example.com   │ 2024-01-14 09:15   │
│ ...                                                     │
└─────────────────────────────────────────────────────────┘
```

---

## Editor Features

### CodeMirror Configuration

```typescript
const extensions = [
  sql({
    dialect: MySQL,
    schema: schemaCompletion,
    tables: tableList,
  }),
  autocompletion({
    override: [customCompletionSource],
  }),
  keymap.of([
    { key: 'Mod-Enter', run: executeQuery },
    { key: 'Mod-/', run: toggleComment },
  ]),
  lineNumbers(),
  highlightActiveLineGutter(),
  foldGutter(),
  bracketMatching(),
]
```

### Syntax Highlighting

MySQL 키워드, 함수, 문자열, 숫자, 주석 구분

### Autocomplete

- SQL 키워드: SELECT, FROM, WHERE, JOIN 등
- 테이블명: 현재 데이터베이스의 테이블
- 컬럼명: 쿼리에 포함된 테이블의 컬럼
- 함수: COUNT, SUM, DATE_FORMAT 등

---

## Keyboard Shortcuts

| Shortcut              | Action           |
| --------------------- | ---------------- |
| `Cmd + Enter`         | 전체 쿼리 실행   |
| `Cmd + Shift + Enter` | 선택 영역만 실행 |
| `Cmd + S`             | 쿼리 저장        |
| `Cmd + /`             | 주석 토글        |
| `Cmd + D`             | 줄 복제          |
| `Cmd + Shift + D`     | 줄 삭제          |
| `Cmd + [`             | 들여쓰기 감소    |
| `Cmd + ]`             | 들여쓰기 증가    |
| `Cmd + F`             | 찾기             |
| `Cmd + H`             | 찾기 및 바꾸기   |
| `Cmd + L`             | 줄 번호로 이동   |
| `Cmd + N`             | 새 탭            |
| `Cmd + W`             | 탭 닫기          |
| `Cmd + 1-9`           | 탭 전환          |

---

## Query Execution

### Single Query

- 커서 위치의 쿼리 또는 전체 에디터 내용 실행
- `;`로 구분된 첫 번째 쿼리만 실행

### Multiple Queries

- 전체 에디터 내용에서 `;`로 구분된 모든 쿼리 순차 실행
- 각 결과를 별도 탭으로 표시

### Query Cancellation

- 실행 중인 쿼리 취소 버튼
- KILL QUERY 명령 전송

---

## Result Display

### Result Table

- Virtual scrolling으로 대용량 결과 최적화
- 컬럼 리사이즈
- 정렬 (클릭)
- 셀 값 복사 (Cmd+C)
- NULL 값 표시: `(NULL)` 회색 이탤릭

### Result Metadata

- Row count
- Execution time
- Affected rows (UPDATE/DELETE)

### Export Options

- **CSV**: 쉼표 구분
- **JSON**: 배열 형태
- **SQL INSERT**: INSERT 문으로 변환
- **Markdown Table**: 마크다운 표

---

## Query History

### Storage

- SQLite 또는 JSON 파일로 로컬 저장
- 최대 1000개 항목 유지
- 오래된 항목 자동 삭제

### History Item

```typescript
interface QueryHistoryItem {
  id: string
  query: string
  database: string
  connectionId: string
  executedAt: Date
  executionTime: number // ms
  rowCount: number
  success: boolean
  error?: string
}
```

### History Panel

```
┌─────────────────────────────────────────────────────────┐
│ 🔍 Search history...                                    │
├─────────────────────────────────────────────────────────┤
│ 10:30 SELECT * FROM users WHERE...           23ms  100 │
│ 10:28 UPDATE posts SET status = ...          45ms    1 │
│ 10:25 SELECT COUNT(*) FROM comments          12ms    1 │
│ ...                                                     │
└─────────────────────────────────────────────────────────┘
```

**Actions:**

- 클릭: 에디터에 쿼리 삽입
- 더블클릭: 즉시 실행
- Delete: 히스토리에서 삭제
- Star: 즐겨찾기 추가

---

## Query Tabs

### Tab State

```typescript
interface QueryTab {
  id: string
  title: string
  content: string
  connectionId: string
  database: string
  isDirty: boolean

  // Execution State
  isExecuting: boolean
  results: QueryResult | null
  error: QueryError | null

  // Editor State
  cursorPosition: { line: number; column: number }
  selection: { start: Position; end: Position } | null
}
```

### Tab Behavior

- 새 탭: `Cmd + N` 또는 `+` 버튼
- 탭 닫기: `Cmd + W` 또는 `×` 버튼
- 저장되지 않은 변경사항 있으면 확인 다이얼로그
- 탭 드래그로 순서 변경

---

## Tauri Commands

### execute_query

```rust
#[tauri::command]
async fn execute_query(
    handle: ConnectionHandle,
    database: String,
    sql: String,
) -> Result<QueryResult, AppError>

struct QueryResult {
    columns: Vec<ColumnInfo>,
    rows: Vec<Vec<Value>>,
    row_count: u64,
    affected_rows: u64,
    execution_time_ms: u64,
    query_type: QueryType,
}

enum QueryType {
    Select,
    Insert,
    Update,
    Delete,
    Other,
}
```

### cancel_query

```rust
#[tauri::command]
async fn cancel_query(query_id: String) -> Result<(), AppError>
```

### get_query_history

```rust
#[tauri::command]
async fn get_query_history(
    connection_id: Option<String>,
    limit: u32,
    offset: u32,
) -> Result<Vec<QueryHistoryItem>, AppError>
```

---

## State Management

```typescript
interface QueryEditorStore {
  // Tabs
  tabs: QueryTab[]
  activeTabId: string | null

  // History
  history: QueryHistoryItem[]

  // Schema Cache (for autocomplete)
  schemaCache: Map<string, TableSchema>

  // Actions
  createTab: () => void
  closeTab: (id: string) => void
  setActiveTab: (id: string) => void
  updateTabContent: (id: string, content: string) => void

  executeQuery: (tabId: string) => Promise<void>
  cancelQuery: (tabId: string) => Promise<void>

  loadHistory: () => Promise<void>
  clearHistory: () => Promise<void>

  exportResults: (tabId: string, format: ExportFormat) => Promise<void>
}
```
