# Sequel Bee - System Architecture

## 1. High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      Sequel Bee App                          │
├─────────────────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────────────────┐  │
│  │                React Frontend (WebView)                │  │
│  │  ┌───────────┐ ┌───────────┐ ┌───────────┐ ┌────────┐ │  │
│  │  │Connections│ │DB Browser │ │Query      │ │AI      │ │  │
│  │  │Feature    │ │Feature    │ │Editor     │ │Assist  │ │  │
│  │  └───────────┘ └───────────┘ └───────────┘ └────────┘ │  │
│  │  ┌───────────────────────────────────────────────────┐ │  │
│  │  │              Zustand State Management              │ │  │
│  │  └───────────────────────────────────────────────────┘ │  │
│  │  ┌───────────────────────────────────────────────────┐ │  │
│  │  │           @tauri-apps/api (IPC Bridge)            │ │  │
│  │  └───────────────────────────────────────────────────┘ │  │
│  └───────────────────────────────────────────────────────┘  │
│                            │                                 │
│                       Tauri IPC                              │
│                            │                                 │
│  ┌───────────────────────────────────────────────────────┐  │
│  │                 Rust Backend (Core)                    │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │  │
│  │  │Connection│ │Query     │ │Schema    │ │AI        │  │  │
│  │  │Manager   │ │Executor  │ │Inspector │ │Client    │  │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘  │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐  │  │
│  │  │SSH       │ │Keychain  │ │Config    │ │History   │  │  │
│  │  │Tunnel    │ │Service   │ │Store     │ │Store     │  │  │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘  │  │
│  └───────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    External Services                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐       │
│  │ MySQL Server │  │ SSH Server   │  │ Claude API   │       │
│  └──────────────┘  └──────────────┘  └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Frontend Architecture

### 2.1 Project Structure

```
src/
├── app/
│   ├── App.tsx                 # Root component
│   ├── router.tsx              # Route definitions
│   └── providers.tsx           # Context providers
│
├── components/
│   ├── ui/                     # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   └── ...
│   └── layouts/
│       ├── MainLayout.tsx
│       ├── Sidebar.tsx
│       └── Header.tsx
│
├── features/
│   ├── connections/
│   │   ├── api/
│   │   │   └── connectionApi.ts
│   │   ├── components/
│   │   │   ├── ConnectionList.tsx
│   │   │   ├── ConnectionForm.tsx
│   │   │   └── ConnectionItem.tsx
│   │   ├── hooks/
│   │   │   └── useConnections.ts
│   │   ├── stores/
│   │   │   └── connectionStore.ts
│   │   └── types/
│   │       └── connection.ts
│   │
│   ├── database-browser/
│   │   ├── api/
│   │   ├── components/
│   │   │   ├── DatabaseSelector.tsx
│   │   │   ├── TableList.tsx
│   │   │   ├── StructureTab.tsx
│   │   │   └── ContentsTab.tsx
│   │   ├── hooks/
│   │   └── stores/
│   │
│   ├── query-editor/
│   │   ├── components/
│   │   │   ├── QueryEditor.tsx
│   │   │   ├── QueryTabs.tsx
│   │   │   ├── ResultTable.tsx
│   │   │   └── QueryHistory.tsx
│   │   ├── hooks/
│   │   └── stores/
│   │
│   └── ai-assistant/
│       ├── components/
│       │   ├── AIPanel.tsx
│       │   └── AISettings.tsx
│       └── stores/
│
├── hooks/
│   ├── useIPC.ts               # Tauri IPC wrapper
│   └── useKeyboardShortcuts.ts
│
├── stores/
│   └── appStore.ts             # Global app state
│
├── types/
│   └── index.ts                # Shared types
│
├── utils/
│   ├── cn.ts                   # className utility
│   └── format.ts               # Formatting helpers
│
└── styles/
    └── globals.css
```

### 2.2 Component Hierarchy

```
App
├── ThemeProvider
├── QueryClientProvider
└── MainLayout
    ├── Header
    │   ├── ConnectionStatus
    │   └── ThemeToggle
    ├── Sidebar
    │   ├── ConnectionList
    │   │   ├── FolderTree
    │   │   └── ConnectionItem[]
    │   └── TableList
    │       └── TableItem[]
    └── MainContent
        ├── DatabaseBrowser
        │   ├── DatabaseSelector
        │   ├── TableTabs
        │   │   ├── StructureTab
        │   │   │   ├── ColumnsTable
        │   │   │   ├── IndexesTable
        │   │   │   └── ForeignKeysTable
        │   │   └── ContentsTab
        │   │       ├── FilterBar
        │   │       ├── DataGrid
        │   │       └── Pagination
        │   └── AIAssistantPanel
        └── QueryEditor
            ├── QueryTabs
            ├── EditorPane (CodeMirror)
            ├── ResultPane
            │   └── ResultTable
            └── HistoryPanel
```

### 2.3 State Management (Zustand)

```typescript
// Global App Store
interface AppStore {
  theme: 'light' | 'dark' | 'system'
  sidebarCollapsed: boolean
  setTheme: (theme: Theme) => void
  toggleSidebar: () => void
}

// Feature-specific stores
// See individual feature docs for details
```

---

## 3. Backend Architecture (Rust)

### 3.1 Module Structure

```
src-tauri/
├── src/
│   ├── main.rs                 # Entry point
│   ├── lib.rs                  # Library exports
│   │
│   ├── commands/               # Tauri commands
│   │   ├── mod.rs
│   │   ├── connection.rs       # Connection CRUD
│   │   ├── database.rs         # Database operations
│   │   ├── query.rs            # Query execution
│   │   └── ai.rs               # AI integration
│   │
│   ├── database/               # MySQL handling
│   │   ├── mod.rs
│   │   ├── pool.rs             # Connection pooling
│   │   ├── schema.rs           # Schema introspection
│   │   └── executor.rs         # Query execution
│   │
│   ├── ssh/                    # SSH tunneling
│   │   ├── mod.rs
│   │   └── tunnel.rs
│   │
│   ├── keychain/               # Credential storage
│   │   └── mod.rs
│   │
│   ├── config/                 # App configuration
│   │   ├── mod.rs
│   │   └── store.rs
│   │
│   ├── ai/                     # Claude API
│   │   ├── mod.rs
│   │   └── client.rs
│   │
│   └── errors/                 # Error handling
│       └── mod.rs
│
├── Cargo.toml
├── tauri.conf.json
└── capabilities/
    └── default.json
```

### 3.2 Connection Manager

```rust
pub struct ConnectionManager {
    pools: HashMap<String, MySqlPool>,
    ssh_tunnels: HashMap<String, SshTunnel>,
}

impl ConnectionManager {
    pub async fn connect(&mut self, config: &ConnectionConfig) -> Result<ConnectionHandle> {
        // 1. SSH 터널 필요 시 생성
        if config.ssh_enabled {
            let tunnel = self.create_ssh_tunnel(&config.ssh_config)?;
            self.ssh_tunnels.insert(config.id.clone(), tunnel);
        }

        // 2. MySQL 커넥션 풀 생성
        let pool = self.create_pool(config).await?;
        self.pools.insert(config.id.clone(), pool);

        Ok(ConnectionHandle::new(config.id.clone()))
    }

    pub async fn execute(&self, handle: &ConnectionHandle, sql: &str) -> Result<QueryResult> {
        let pool = self.pools.get(&handle.id)?;
        sqlx::query(sql).fetch_all(pool).await
    }
}
```

### 3.3 Query Executor

```rust
pub struct QueryExecutor {
    manager: Arc<Mutex<ConnectionManager>>,
}

impl QueryExecutor {
    pub async fn execute(&self, handle: &ConnectionHandle, sql: &str) -> Result<QueryResult> {
        let start = Instant::now();

        let manager = self.manager.lock().await;
        let rows = manager.execute(handle, sql).await?;

        let execution_time = start.elapsed();

        Ok(QueryResult {
            columns: self.extract_columns(&rows),
            rows: self.convert_rows(rows),
            execution_time_ms: execution_time.as_millis() as u64,
        })
    }
}
```

---

## 4. IPC Communication

### 4.1 Command Pattern

**Rust Side:**

```rust
#[tauri::command]
async fn execute_query(
    handle: ConnectionHandle,
    database: String,
    sql: String,
    state: State<'_, AppState>,
) -> Result<QueryResult, AppError> {
    let executor = state.query_executor.lock().await;
    executor.execute(&handle, &database, &sql).await
}
```

**TypeScript Side:**

```typescript
import { invoke } from '@tauri-apps/api/core'

export async function executeQuery(
  handle: ConnectionHandle,
  database: string,
  sql: string
): Promise<QueryResult> {
  return invoke<QueryResult>('execute_query', {
    handle,
    database,
    sql,
  })
}
```

### 4.2 Event System

**Rust - Emit Events:**

```rust
// 쿼리 진행 상태 전송
app_handle.emit_all("query:progress", QueryProgress {
    id: query_id,
    status: "running",
    rows_fetched: 1000,
})?;
```

**TypeScript - Listen to Events:**

```typescript
import { listen } from '@tauri-apps/api/event'

const unlisten = await listen<QueryProgress>('query:progress', (event) => {
  console.log('Progress:', event.payload.rows_fetched)
})

// Cleanup
unlisten()
```

### 4.3 Error Handling

```rust
#[derive(Debug, thiserror::Error, Serialize)]
pub enum AppError {
    #[error("Connection failed: {0}")]
    ConnectionFailed(String),

    #[error("Query failed: {0}")]
    QueryFailed(String),

    #[error("SSH tunnel failed: {0}")]
    SshTunnelFailed(String),

    #[error("Keychain error: {0}")]
    KeychainError(String),

    #[error("AI API error: {0}")]
    AiApiError(String),
}

impl From<AppError> for tauri::Error {
    fn from(error: AppError) -> Self {
        tauri::Error::Anyhow(anyhow::anyhow!(error.to_string()))
    }
}
```

---

## 5. Security Architecture

### 5.1 Credential Storage

```rust
use keyring::Entry;

const SERVICE_NAME: &str = "sequel-bee";

pub struct KeychainService;

impl KeychainService {
    pub fn store_password(connection_id: &str, password: &str) -> Result<()> {
        let entry = Entry::new(SERVICE_NAME, connection_id)?;
        entry.set_password(password)?;
        Ok(())
    }

    pub fn get_password(connection_id: &str) -> Result<String> {
        let entry = Entry::new(SERVICE_NAME, connection_id)?;
        entry.get_password().map_err(Into::into)
    }

    pub fn delete_password(connection_id: &str) -> Result<()> {
        let entry = Entry::new(SERVICE_NAME, connection_id)?;
        entry.delete_credential()?;
        Ok(())
    }
}
```

### 5.2 CSP (Content Security Policy)

```json
// tauri.conf.json
{
  "app": {
    "security": {
      "csp": "default-src 'self'; connect-src 'self' https://api.anthropic.com; style-src 'self' 'unsafe-inline'"
    }
  }
}
```

### 5.3 Capabilities

```json
// capabilities/default.json
{
  "$schema": "../gen/schemas/desktop-schema.json",
  "identifier": "default",
  "description": "Default permissions",
  "windows": ["main"],
  "permissions": ["core:default", "store:allow-get", "store:allow-set", "store:allow-delete"]
}
```

---

## 6. Data Flow

### 6.1 Connection Flow

```
User clicks "Connect"
    │
    ▼
Frontend: connectionStore.connect(id)
    │
    ▼
IPC: invoke('connect', { connectionId })
    │
    ▼
Rust: ConnectionManager.connect()
    │
    ├── SSH enabled? → Create SSH Tunnel
    │
    ▼
Rust: Create MySQL Pool
    │
    ▼
Return ConnectionHandle
    │
    ▼
Frontend: Update store, navigate to browser
```

### 6.2 Query Flow

```
User executes query
    │
    ▼
Frontend: queryStore.executeQuery(sql)
    │
    ▼
IPC: invoke('execute_query', { handle, database, sql })
    │
    ▼
Rust: QueryExecutor.execute()
    │
    ├── Parse SQL
    ├── Execute on MySQL
    ├── Convert result rows
    │
    ▼
Return QueryResult
    │
    ▼
Frontend: Update results in store
    │
    ▼
Render ResultTable
```

---

## 7. Performance Considerations

### 7.1 Connection Pooling

- `sqlx` 기본 풀링 사용
- 최대 연결 수: 10
- 유휴 타임아웃: 10분

### 7.2 Result Streaming

- 대용량 결과: 청크 단위로 스트리밍
- Event를 통해 진행 상태 전송
- 프론트엔드에서 점진적 렌더링

### 7.3 Schema Caching

- 테이블 구조 메모리 캐싱
- TTL: 5분
- 수동 새로고침 지원

### 7.4 Virtual Scrolling

- `@tanstack/react-virtual` 사용
- 화면에 보이는 행만 렌더링
- 수만 행도 부드럽게 스크롤

---

## 8. Configuration Files

### 8.1 tauri.conf.json

```json
{
  "$schema": "https://schema.tauri.app/config/2",
  "productName": "Sequel Bee",
  "identifier": "com.moka-a.sequel-bee",
  "version": "0.1.0",
  "build": {
    "frontendDist": "../dist"
  },
  "app": {
    "windows": [
      {
        "title": "Sequel Bee",
        "width": 1280,
        "height": 800,
        "minWidth": 960,
        "minHeight": 600
      }
    ]
  },
  "bundle": {
    "active": true,
    "targets": ["dmg", "app"],
    "macOS": {
      "minimumSystemVersion": "10.15"
    }
  }
}
```

### 8.2 Cargo.toml (핵심 의존성)

```toml
[dependencies]
tauri = { version = "2", features = ["macos-private-api"] }
sqlx = { version = "0.8", features = ["runtime-tokio", "mysql"] }
ssh2 = "0.9"
keyring = "3"
tokio = { version = "1", features = ["full"] }
serde = { version = "1", features = ["derive"] }
thiserror = "2"
reqwest = { version = "0.12", features = ["json"] }
```
