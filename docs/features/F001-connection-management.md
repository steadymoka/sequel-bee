# F001: Connection Management

## Overview

MySQL 데이터베이스 연결 정보를 관리하고, 안전하게 저장하는 기능을 제공합니다.

---

## User Stories

| ID     | Story                                                                          |
| ------ | ------------------------------------------------------------------------------ |
| US-001 | 개발자로서, 연결 정보를 저장하여 매번 입력하지 않고 빠르게 접속하고 싶다       |
| US-002 | 사용자로서, 연결을 프로젝트별 폴더로 정리하고 싶다                             |
| US-003 | 사용자로서, SSH 터널을 통해 원격 서버의 DB에 접속하고 싶다                     |
| US-004 | 사용자로서, 연결에 색상 라벨을 지정하여 환경(dev/staging/prod)을 구분하고 싶다 |
| US-005 | 사용자로서, 저장 전 연결이 정상인지 테스트하고 싶다                            |

---

## Data Model

### Connection

```typescript
interface Connection {
  id: string // UUID v4
  name: string // 표시 이름
  host: string // MySQL 호스트
  port: number // MySQL 포트 (default: 3306)
  username: string // MySQL 사용자명
  database?: string // 기본 데이터베이스

  // SSH 설정
  sshEnabled: boolean
  sshConfig?: SSHConfig

  // 정리 설정
  folderId?: string // 상위 폴더 ID
  color?: ConnectionColor // 라벨 색상

  // 메타데이터
  createdAt: Date
  updatedAt: Date
  lastConnectedAt?: Date
}

type ConnectionColor = 'red' | 'orange' | 'yellow' | 'green' | 'blue' | 'purple' | 'gray'
```

### SSHConfig

```typescript
interface SSHConfig {
  host: string // SSH 서버 호스트
  port: number // SSH 포트 (default: 22)
  username: string // SSH 사용자명
  authMethod: 'password' | 'key'
  privateKeyPath?: string // SSH 키 파일 경로
}
```

### Folder

```typescript
interface Folder {
  id: string
  name: string
  parentId?: string // 중첩 폴더 지원
  order: number // 정렬 순서
}
```

---

## UI Components

### ConnectionSidebar

사이드바에 연결 목록을 트리 형태로 표시

```
📁 Production
  ├── 🔴 prod-master
  └── 🔴 prod-replica
📁 Development
  ├── 🟢 dev-local
  └── 🟢 dev-docker
🟡 staging-server
```

### ConnectionForm

연결 생성/수정 모달

**Tabs:**

1. **Standard**: 기본 연결 정보 (host, port, user, password, database)
2. **SSH**: SSH 터널 설정
3. **Advanced**: 타임아웃, SSL 설정 등

**Form Fields:**

- Name (required)
- Host (required)
- Port (default: 3306)
- Username (required)
- Password (stored in Keychain)
- Database (optional)
- Color Label (optional)
- Folder (optional)

### ConnectionItem

연결 목록의 각 항목

- 색상 인디케이터
- 연결 이름
- 호스트 정보 (hover 시)
- Context menu (Edit, Duplicate, Delete)

---

## Tauri Commands

### create_connection

```rust
#[tauri::command]
async fn create_connection(
    config: ConnectionConfig,
    password: String,
    ssh_password: Option<String>,
) -> Result<Connection, AppError>
```

### update_connection

```rust
#[tauri::command]
async fn update_connection(
    id: String,
    config: ConnectionConfig,
    password: Option<String>,
) -> Result<Connection, AppError>
```

### delete_connection

```rust
#[tauri::command]
async fn delete_connection(id: String) -> Result<(), AppError>
```

### test_connection

```rust
#[tauri::command]
async fn test_connection(
    config: ConnectionConfig,
    password: String,
    ssh_password: Option<String>,
) -> Result<TestResult, AppError>

struct TestResult {
    success: bool,
    message: String,
    latency_ms: Option<u64>,
}
```

### connect

```rust
#[tauri::command]
async fn connect(
    connection_id: String,
) -> Result<ConnectionHandle, AppError>
```

### disconnect

```rust
#[tauri::command]
async fn disconnect(handle: ConnectionHandle) -> Result<(), AppError>
```

---

## Security Considerations

### Credential Storage

- 비밀번호는 절대 평문 저장 금지
- macOS Keychain API 사용 (`keyring` crate)
- 각 연결별 고유 키로 저장: `sequel-bee:{connection_id}`

### SSH Key Handling

- Private key 파일은 저장하지 않고 경로만 참조
- 키 passphrase는 Keychain에 별도 저장

### Logging

- 비밀번호, 키 내용은 로그에 절대 기록 금지
- 연결 문자열 로깅 시 credential 마스킹

---

## Error Handling

| Error              | User Message                   | Recovery               |
| ------------------ | ------------------------------ | ---------------------- |
| Connection Timeout | "연결 시간이 초과되었습니다"   | 호스트/포트 확인 안내  |
| Auth Failed        | "인증에 실패했습니다"          | 사용자명/비밀번호 확인 |
| Host Unreachable   | "호스트에 연결할 수 없습니다"  | 네트워크 확인          |
| SSH Tunnel Failed  | "SSH 터널 생성에 실패했습니다" | SSH 설정 확인          |
| Keychain Error     | "보안 저장소 접근 실패"        | 시스템 권한 확인       |

---

## State Management (Zustand)

```typescript
interface ConnectionStore {
  // State
  connections: Connection[]
  folders: Folder[]
  activeConnectionId: string | null
  connectionHandle: ConnectionHandle | null
  isConnecting: boolean

  // Actions
  loadConnections: () => Promise<void>
  createConnection: (config: ConnectionConfig) => Promise<Connection>
  updateConnection: (id: string, config: Partial<ConnectionConfig>) => Promise<void>
  deleteConnection: (id: string) => Promise<void>
  connect: (id: string) => Promise<void>
  disconnect: () => Promise<void>

  // Folder Actions
  createFolder: (name: string, parentId?: string) => Promise<Folder>
  moveConnection: (connectionId: string, folderId: string | null) => Promise<void>
}
```
