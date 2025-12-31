# F004: AI Query Assistant

## Overview

자연어를 SQL 쿼리로 변환하는 AI 기능을 제공합니다. Claude API를 활용하여 데이터베이스 스키마를 이해하고 정확한 MySQL 쿼리를 생성합니다.

---

## User Stories

| ID     | Story                                                                 |
| ------ | --------------------------------------------------------------------- |
| US-030 | 사용자로서, 자연어로 원하는 데이터를 설명하면 SQL로 변환해주길 원한다 |
| US-031 | 사용자로서, 생성된 SQL이 현재 DB 스키마에 맞게 정확하길 원한다        |
| US-032 | 사용자로서, 복잡한 JOIN이나 서브쿼리도 자연어로 요청하고 싶다         |
| US-033 | 사용자로서, 생성된 쿼리에 대한 설명을 받고 싶다                       |
| US-034 | 사용자로서, AI API 키를 안전하게 저장하고 싶다                        |

---

## UI Layout

### AI Assistant Panel

Query Editor 옆에 접을 수 있는 패널로 표시

```
┌─────────────────────────────────────────────────────────┐
│ 🤖 AI Query Assistant                           [−][×] │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ ┌─────────────────────────────────────────────────────┐│
│ │ "지난 달에 가입한 사용자 중 게시글을 3개 이상      ││
│ │  작성한 사람의 이름과 이메일을 알려줘"             ││
│ └─────────────────────────────────────────────────────┘│
│                                          [Generate SQL] │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ Generated SQL:                                          │
│ ┌─────────────────────────────────────────────────────┐│
│ │ SELECT u.name, u.email                              ││
│ │ FROM users u                                        ││
│ │ JOIN posts p ON u.id = p.user_id                    ││
│ │ WHERE u.created_at >= DATE_SUB(NOW(), INTERVAL 1 M..││
│ │ GROUP BY u.id                                       ││
│ │ HAVING COUNT(p.id) >= 3;                            ││
│ └─────────────────────────────────────────────────────┘│
│                              [Copy] [Insert to Editor]  │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ 📝 Explanation:                                         │
│ This query joins the users and posts tables...          │
└─────────────────────────────────────────────────────────┘
```

### Settings (API Configuration)

```
┌─────────────────────────────────────────────────────────┐
│ AI Settings                                             │
├─────────────────────────────────────────────────────────┤
│ Provider: [Claude (Anthropic) ▼]                        │
│                                                         │
│ API Key: [••••••••••••••••••••••]  [Show] [Test]       │
│                                                         │
│ Model: [claude-sonnet-4-20250514 ▼]                       │
│                                                         │
│ ☑ Include query explanation                            │
│ ☐ Auto-optimize generated queries                      │
└─────────────────────────────────────────────────────────┘
```

---

## Architecture

### Flow

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│ Natural Lang │ ──▶ │ Schema       │ ──▶ │ Claude API   │
│ Input        │     │ Context      │     │ Request      │
└──────────────┘     └──────────────┘     └──────────────┘
                                                  │
                                                  ▼
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│ Display      │ ◀── │ Parse        │ ◀── │ Claude API   │
│ Result       │     │ Response     │     │ Response     │
└──────────────┘     └──────────────┘     └──────────────┘
```

### Schema Context Builder

현재 데이터베이스의 스키마 정보를 Claude에게 전달할 컨텍스트로 변환

```typescript
function buildSchemaContext(tables: TableSchema[]): string {
  let context = 'Database Schema:\n\n'

  for (const table of tables) {
    context += `Table: ${table.name}\n`
    context += 'Columns:\n'
    for (const col of table.columns) {
      context += `  - ${col.name} (${col.type})`
      if (col.key === 'PRI') context += ' PRIMARY KEY'
      if (col.key === 'UNI') context += ' UNIQUE'
      context += '\n'
    }

    if (table.foreignKeys.length > 0) {
      context += 'Foreign Keys:\n'
      for (const fk of table.foreignKeys) {
        context += `  - ${fk.column} -> ${fk.referenceTable}.${fk.referenceColumn}\n`
      }
    }
    context += '\n'
  }

  return context
}
```

---

## Prompt Engineering

### System Prompt

```
You are a MySQL query expert. Generate valid MySQL queries based on the user's natural language request.

Rules:
1. ONLY use tables and columns from the provided schema
2. Follow MySQL 8.0 syntax
3. Use appropriate JOINs when multiple tables are needed
4. Include comments explaining complex parts
5. Optimize for readability and performance
6. Never use SELECT * in production queries
7. Always specify column names explicitly

Output format:
1. First, output the SQL query in a code block
2. Then, provide a brief explanation of what the query does
```

### User Prompt Template

```
Schema:
{schema_context}

User request:
{natural_language_input}

Generate a MySQL query for this request.
```

---

## Claude API Integration

### Request

```typescript
interface ClaudeRequest {
  model: 'claude-sonnet-4-20250514' | 'claude-3-haiku-20240307'
  max_tokens: 1024
  temperature: 0.1 // 낮은 temperature로 일관된 결과
  system: string
  messages: Message[]
}
```

### Response Parsing

````typescript
interface AIGeneratedQuery {
  sql: string
  explanation: string
  warnings?: string[]
  suggestedIndexes?: string[]
}

function parseClaudeResponse(response: string): AIGeneratedQuery {
  // Extract SQL from code block
  const sqlMatch = response.match(/```sql\n([\s\S]*?)```/)
  const sql = sqlMatch ? sqlMatch[1].trim() : ''

  // Extract explanation
  const explanation = response.replace(/```sql[\s\S]*?```/, '').trim()

  return { sql, explanation }
}
````

---

## Tauri Commands

### generate_sql

```rust
#[tauri::command]
async fn generate_sql(
    handle: ConnectionHandle,
    database: String,
    natural_language: String,
) -> Result<GeneratedQuery, AppError>

struct GeneratedQuery {
    sql: String,
    explanation: String,
    tokens_used: u32,
}
```

### explain_sql

```rust
#[tauri::command]
async fn explain_sql(
    sql: String,
) -> Result<String, AppError>
```

### set_ai_api_key

```rust
#[tauri::command]
async fn set_ai_api_key(
    api_key: String,
) -> Result<(), AppError>
// API key는 Keychain에 저장
```

### test_ai_connection

```rust
#[tauri::command]
async fn test_ai_connection() -> Result<bool, AppError>
```

---

## Security & Privacy

### API Key Storage

- Claude API 키는 macOS Keychain에 저장
- 앱 종료 후에도 유지
- Keychain 키: `sequel-bee:claude-api-key`

### Data Privacy

- **전송되는 정보**: 스키마 구조 (테이블명, 컬럼명, 타입)
- **전송되지 않는 정보**: 실제 데이터, 연결 정보, 비밀번호
- 사용자에게 어떤 정보가 전송되는지 명시

### Rate Limiting

- 분당 요청 수 제한
- 과도한 API 사용 방지
- 사용량 표시 (선택적)

---

## Error Handling

| Error            | User Message                 | Recovery         |
| ---------------- | ---------------------------- | ---------------- |
| Invalid API Key  | "API 키가 유효하지 않습니다" | 설정에서 키 확인 |
| Rate Limit       | "요청 한도에 도달했습니다"   | 잠시 후 재시도   |
| Network Error    | "네트워크 연결을 확인하세요" | 재시도 버튼      |
| Invalid Response | "응답을 처리할 수 없습니다"  | 다시 생성        |
| Schema Too Large | "스키마가 너무 큽니다"       | 테이블 선택 안내 |

---

## State Management

```typescript
interface AIAssistantStore {
  // State
  isConfigured: boolean
  isGenerating: boolean
  lastQuery: string
  lastResult: GeneratedQuery | null
  error: string | null

  // Settings
  model: 'claude-sonnet-4-20250514' | 'claude-3-haiku-20240307'
  includeExplanation: boolean

  // History
  generationHistory: GenerationHistoryItem[]

  // Actions
  generateSQL: (naturalLanguage: string) => Promise<void>
  explainSQL: (sql: string) => Promise<void>
  setApiKey: (key: string) => Promise<void>
  testConnection: () => Promise<boolean>
  insertToEditor: () => void
  copyToClipboard: () => void
}

interface GenerationHistoryItem {
  id: string
  input: string
  output: GeneratedQuery
  timestamp: Date
}
```

---

## Future Enhancements (Post-MVP)

- **Query Optimization**: 생성된 쿼리 자동 최적화 제안
- **Index Suggestions**: 쿼리 성능 향상을 위한 인덱스 제안
- **Query Fix**: 에러 발생 시 자동 수정 제안
- **Multi-turn Conversation**: 대화형 쿼리 수정
- **Custom Templates**: 자주 사용하는 패턴 학습
