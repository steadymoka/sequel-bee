# Sequel Bee - Technology Stack

## Overview

| Layer             | Technology            |
| ----------------- | --------------------- |
| Desktop Framework | Tauri 2.x             |
| Frontend          | React 18 + TypeScript |
| Backend           | Rust                  |
| Build Tool        | Vite                  |
| Database Driver   | sqlx (Rust)           |
| SSH               | ssh2 (Rust)           |
| AI                | Claude API            |

---

## Frontend Dependencies

### Core

| Package      | Version | Purpose          |
| ------------ | ------- | ---------------- |
| `react`      | ^18.3.1 | UI 라이브러리    |
| `react-dom`  | ^18.3.1 | React DOM 렌더러 |
| `typescript` | ^5.6.0  | 타입 안전성      |
| `vite`       | ^6.0.0  | 빌드 도구        |

### Routing

| Package            | Version | Purpose           |
| ------------------ | ------- | ----------------- |
| `react-router-dom` | ^7.0.0  | 클라이언트 라우팅 |

### State Management

| Package                 | Version | Purpose          |
| ----------------------- | ------- | ---------------- |
| `zustand`               | ^5.0.0  | 글로벌 상태 관리 |
| `@tanstack/react-query` | ^5.60.0 | 서버 상태 관리   |

### UI Components

| Package                         | Version  | Purpose              |
| ------------------------------- | -------- | -------------------- |
| `tailwindcss`                   | ^3.4.0   | 유틸리티 CSS         |
| `@radix-ui/react-dialog`        | ^1.1.0   | 모달 다이얼로그      |
| `@radix-ui/react-dropdown-menu` | ^2.1.0   | 드롭다운 메뉴        |
| `@radix-ui/react-select`        | ^2.1.0   | 셀렉트 컴포넌트      |
| `@radix-ui/react-tabs`          | ^1.1.0   | 탭 컴포넌트          |
| `@radix-ui/react-tooltip`       | ^1.1.0   | 툴팁                 |
| `@radix-ui/react-context-menu`  | ^2.2.0   | 컨텍스트 메뉴        |
| `@radix-ui/react-scroll-area`   | ^1.2.0   | 커스텀 스크롤        |
| `lucide-react`                  | ^0.460.0 | 아이콘               |
| `class-variance-authority`      | ^0.7.0   | 컴포넌트 variants    |
| `clsx`                          | ^2.1.0   | 조건부 클래스        |
| `tailwind-merge`                | ^2.5.0   | Tailwind 클래스 병합 |

### Code Editor

| Package                    | Version | Purpose                  |
| -------------------------- | ------- | ------------------------ |
| `@uiw/react-codemirror`    | ^4.23.0 | CodeMirror React wrapper |
| `@codemirror/lang-sql`     | ^6.8.0  | SQL 언어 지원            |
| `@codemirror/autocomplete` | ^6.18.0 | 자동완성                 |
| `@codemirror/view`         | ^6.34.0 | 에디터 뷰                |
| `@codemirror/state`        | ^6.4.0  | 에디터 상태              |
| `@codemirror/commands`     | ^6.7.0  | 에디터 명령어            |

### Table/Data Grid

| Package                   | Version | Purpose         |
| ------------------------- | ------- | --------------- |
| `@tanstack/react-table`   | ^8.20.0 | 헤드리스 테이블 |
| `@tanstack/react-virtual` | ^3.10.0 | 가상 스크롤링   |

### Utilities

| Package    | Version | Purpose     |
| ---------- | ------- | ----------- |
| `date-fns` | ^4.1.0  | 날짜 포매팅 |
| `zod`      | ^3.23.0 | 스키마 검증 |
| `uuid`     | ^11.0.0 | UUID 생성   |

### Tauri Integration

| Package                    | Version | Purpose              |
| -------------------------- | ------- | -------------------- |
| `@tauri-apps/api`          | ^2.1.0  | Tauri JavaScript API |
| `@tauri-apps/plugin-store` | ^2.2.0  | 로컬 데이터 저장     |

---

## Backend Dependencies (Rust)

### Tauri Core

| Crate                | Version | Purpose              |
| -------------------- | ------- | -------------------- |
| `tauri`              | 2.1     | 데스크톱 프레임워크  |
| `tauri-build`        | 2.0     | 빌드 도구            |
| `tauri-plugin-store` | 2.2     | 로컬 저장소 플러그인 |

### Database

| Crate  | Version | Purpose               |
| ------ | ------- | --------------------- |
| `sqlx` | 0.8     | 비동기 MySQL 드라이버 |

**sqlx features:**

- `runtime-tokio`: Tokio 런타임
- `mysql`: MySQL 지원
- `chrono`: 날짜/시간 타입

### SSH

| Crate  | Version | Purpose           |
| ------ | ------- | ----------------- |
| `ssh2` | 0.9     | SSH 프로토콜 구현 |

### Security

| Crate     | Version | Purpose             |
| --------- | ------- | ------------------- |
| `keyring` | 3.3     | macOS Keychain 접근 |
| `secrecy` | 0.10    | 민감 데이터 처리    |

### Async Runtime

| Crate   | Version | Purpose       |
| ------- | ------- | ------------- |
| `tokio` | 1.0     | 비동기 런타임 |

**tokio features:**

- `full`: 모든 기능

### Serialization

| Crate        | Version | Purpose           |
| ------------ | ------- | ----------------- |
| `serde`      | 1.0     | 직렬화 프레임워크 |
| `serde_json` | 1.0     | JSON 직렬화       |

### Error Handling

| Crate       | Version | Purpose        |
| ----------- | ------- | -------------- |
| `thiserror` | 2.0     | 에러 타입 정의 |
| `anyhow`    | 1.0     | 에러 전파      |

### HTTP Client (AI API)

| Crate     | Version | Purpose         |
| --------- | ------- | --------------- |
| `reqwest` | 0.12    | HTTP 클라이언트 |

**reqwest features:**

- `json`: JSON 지원
- `rustls-tls`: TLS 지원

### Utilities

| Crate     | Version | Purpose        |
| --------- | ------- | -------------- |
| `uuid`    | 1.11    | UUID 생성      |
| `chrono`  | 0.4     | 날짜/시간 처리 |
| `tracing` | 0.1     | 로깅           |

---

## Development Tools

### Code Quality

| Tool        | Purpose                    |
| ----------- | -------------------------- |
| ESLint      | JavaScript/TypeScript 린팅 |
| Prettier    | 코드 포매팅                |
| Husky       | Git hooks                  |
| lint-staged | 스테이징 파일 린팅         |
| Clippy      | Rust 린팅                  |
| rustfmt     | Rust 포매팅                |

### Testing

| Tool                   | Purpose                |
| ---------------------- | ---------------------- |
| Vitest                 | 유닛 테스트 (Frontend) |
| @testing-library/react | 컴포넌트 테스트        |
| Playwright             | E2E 테스트             |
| cargo test             | Rust 테스트            |

### Build & Bundle

| Tool         | Purpose           |
| ------------ | ----------------- |
| Vite         | Frontend 번들링   |
| Tauri CLI    | 앱 빌드 및 패키징 |
| PostCSS      | CSS 처리          |
| Autoprefixer | CSS 벤더 프리픽스 |

---

## Configuration Files

### package.json (scripts)

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "tauri": "tauri",
    "lint": "eslint . --ext ts,tsx",
    "lint:fix": "eslint . --ext ts,tsx --fix",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:e2e": "playwright test",
    "prepare": "husky"
  }
}
```

### tsconfig.json (핵심 설정)

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "jsx": "react-jsx",
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

### vite.config.ts

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
  },
  envPrefix: ['VITE_', 'TAURI_'],
  build: {
    target: 'esnext',
    minify: !process.env.TAURI_DEBUG,
    sourcemap: !!process.env.TAURI_DEBUG,
  },
})
```

### tailwind.config.ts

```typescript
import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Custom colors
      },
    },
  },
  plugins: [],
} satisfies Config
```

---

## Environment Requirements

### Development

- Node.js 20.x LTS
- Rust 1.75+
- Xcode Command Line Tools (macOS)

### Build

- macOS 12+ (Monterey)
- Apple Developer Account (for signing)

### Runtime

- macOS 10.15+ (Catalina)

---

## Version Management

### Recommended Tools

- `nvm` - Node.js 버전 관리
- `rustup` - Rust 버전 관리

### .nvmrc

```
20
```

### rust-toolchain.toml

```toml
[toolchain]
channel = "stable"
```
