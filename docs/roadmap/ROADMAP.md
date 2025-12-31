# Sequel Bee - Development Roadmap

## Overview

개발은 6개의 Phase로 나누어 진행됩니다. 각 Phase는 이전 Phase의 완료를 전제로 합니다.

---

## Phase 0: Project Setup

### 목표

프로젝트 기반 구조 설정 및 개발 환경 구축

### Tasks

#### 0.1 Tauri + React 프로젝트 초기화

- [ ] `npm create tauri-app@latest` 실행
- [ ] React + TypeScript + Vite 템플릿 선택
- [ ] 기본 폴더 구조 생성

#### 0.2 Frontend 설정

- [ ] Tailwind CSS 설정
- [ ] shadcn/ui 초기화
- [ ] ESLint + Prettier 설정
- [ ] Husky + lint-staged 설정

#### 0.3 Backend 설정

- [ ] Cargo.toml 의존성 추가
- [ ] 모듈 구조 생성
- [ ] 기본 에러 타입 정의

#### 0.4 CI/CD 설정

- [ ] GitHub Actions workflow
- [ ] 자동 빌드 테스트
- [ ] 릴리즈 파이프라인 (draft)

### Deliverables

- 실행 가능한 빈 Tauri 앱
- 개발 환경 설정 완료

---

## Phase 1: Core Infrastructure

### 목표

앱의 기본 인프라 구축

### Tasks

#### 1.1 Rust Backend Foundation

- [ ] 에러 핸들링 프레임워크 (`thiserror`)
- [ ] 앱 상태 관리 구조
- [ ] 기본 Tauri 커맨드 패턴

#### 1.2 MySQL 연결 기반

- [ ] `sqlx` MySQL 드라이버 연동
- [ ] 커넥션 풀 구현
- [ ] 기본 쿼리 실행 테스트

#### 1.3 Frontend Foundation

- [ ] 메인 레이아웃 컴포넌트
- [ ] Sidebar 컴포넌트
- [ ] 라우터 설정 (React Router)

#### 1.4 Theme System

- [ ] Light/Dark 모드 구현
- [ ] 시스템 테마 감지
- [ ] 테마 저장 (localStorage)

### Deliverables

- MySQL 연결 가능한 기본 앱
- 레이아웃 구조 완성

---

## Phase 2: Connection Management

### 목표

MySQL 연결 정보 관리 기능 구현

### Tasks

#### 2.1 Basic Connections

- [ ] 연결 데이터 모델 정의
- [ ] 연결 생성 폼 UI
- [ ] 연결 정보 저장 (tauri-plugin-store)
- [ ] 연결 테스트 기능

#### 2.2 Keychain Integration

- [ ] `keyring` crate 연동
- [ ] 비밀번호 저장/조회
- [ ] SSH 키 passphrase 저장

#### 2.3 SSH Tunneling

- [ ] `ssh2` crate 연동
- [ ] SSH 터널 생성/관리
- [ ] Password/Key 인증 지원

#### 2.4 Connection Organization

- [ ] 폴더 구조 구현
- [ ] 색상 라벨 기능
- [ ] 드래그 앤 드롭 정렬

#### 2.5 Connection List UI

- [ ] 사이드바 연결 목록
- [ ] 컨텍스트 메뉴 (Edit, Delete, Duplicate)
- [ ] 연결 상태 표시

### Deliverables

- SSH 터널 포함 완전한 연결 관리
- Keychain 통합 보안 저장

---

## Phase 3: Database Browser

### 목표

데이터베이스 구조 탐색 기능 구현

### Tasks

#### 3.1 Database/Table Navigation

- [ ] 데이터베이스 목록 조회
- [ ] 데이터베이스 선택 드롭다운
- [ ] 테이블 목록 사이드바
- [ ] 테이블 검색/필터

#### 3.2 Structure Tab

- [ ] 컬럼 정보 테이블
- [ ] 인덱스 정보 테이블
- [ ] Foreign Key 정보 테이블
- [ ] 테이블 메타데이터 (engine, row count 등)

#### 3.3 Contents Tab - Basic

- [ ] 테이블 데이터 조회
- [ ] 기본 페이지네이션
- [ ] 컬럼 정렬
- [ ] NULL 값 표시

#### 3.4 Contents Tab - Advanced

- [ ] 필터 바 구현
- [ ] 다중 필터 조건
- [ ] Virtual scrolling (대용량 최적화)
- [ ] 컬럼 리사이즈

#### 3.5 Data Export

- [ ] CSV 내보내기
- [ ] JSON 내보내기
- [ ] 클립보드 복사

### Deliverables

- 완전한 스키마 브라우저
- 필터/정렬 가능한 데이터 뷰어

---

## Phase 4: Query Editor

### 목표

SQL 에디터 및 실행 기능 구현

### Tasks

#### 4.1 CodeMirror Integration

- [ ] CodeMirror 6 설정
- [ ] MySQL 구문 하이라이팅
- [ ] 기본 에디터 기능 (line numbers, folding)

#### 4.2 Autocomplete

- [ ] SQL 키워드 자동완성
- [ ] 테이블명 자동완성
- [ ] 컬럼명 자동완성 (context-aware)

#### 4.3 Query Execution

- [ ] 쿼리 실행 (Cmd+Enter)
- [ ] 선택 영역 실행
- [ ] 쿼리 취소
- [ ] 실행 시간 표시

#### 4.4 Result Display

- [ ] 결과 테이블 컴포넌트
- [ ] 메타데이터 (row count, time)
- [ ] 에러 메시지 표시

#### 4.5 Query Tabs

- [ ] 다중 탭 관리
- [ ] 탭 생성/닫기
- [ ] 탭 상태 유지

#### 4.6 Query History

- [ ] 실행 히스토리 저장
- [ ] 히스토리 패널 UI
- [ ] 히스토리 검색
- [ ] 히스토리에서 재실행

#### 4.7 Export Results

- [ ] CSV 내보내기
- [ ] JSON 내보내기
- [ ] SQL INSERT 문 생성
- [ ] Markdown 테이블

### Deliverables

- 풀 기능 SQL 에디터
- 쿼리 히스토리 시스템

---

## Phase 5: AI Assistant

### 목표

Claude API를 활용한 자연어 → SQL 변환 기능

### Tasks

#### 5.1 Claude API Integration

- [ ] Claude API 클라이언트 (Rust)
- [ ] API 키 저장 (Keychain)
- [ ] 연결 테스트 기능

#### 5.2 Schema Context

- [ ] 스키마 정보 수집
- [ ] 컨텍스트 문자열 생성
- [ ] 토큰 최적화

#### 5.3 Query Generation

- [ ] 프롬프트 엔지니어링
- [ ] 자연어 입력 UI
- [ ] SQL 생성 및 표시
- [ ] 쿼리 설명 표시

#### 5.4 AI Panel UI

- [ ] 접이식 사이드 패널
- [ ] 입력 텍스트 영역
- [ ] 결과 표시 영역
- [ ] 에디터로 삽입 버튼

#### 5.5 Settings

- [ ] AI 설정 페이지
- [ ] 모델 선택
- [ ] API 키 관리

### Deliverables

- 자연어 → SQL 변환 기능
- AI 설정 관리

---

## Phase 6: Polish & Release

### 목표

앱 완성도 향상 및 배포 준비

### Tasks

#### 6.1 Performance Optimization

- [ ] 번들 사이즈 최적화
- [ ] 렌더링 성능 개선
- [ ] 메모리 사용량 최적화

#### 6.2 Error Handling

- [ ] 사용자 친화적 에러 메시지
- [ ] 에러 복구 가이드
- [ ] 에러 로깅

#### 6.3 Keyboard Shortcuts

- [ ] 전역 단축키 정의
- [ ] 단축키 도움말
- [ ] 커스텀 단축키 (optional)

#### 6.4 macOS Integration

- [ ] 메뉴 바 설정
- [ ] Touch Bar 지원 (optional)
- [ ] 알림 센터 연동 (optional)

#### 6.5 Documentation

- [ ] README.md 완성
- [ ] 사용자 가이드
- [ ] 개발자 문서

#### 6.6 Testing

- [ ] Unit 테스트
- [ ] Integration 테스트
- [ ] E2E 테스트 (Playwright)

#### 6.7 Release Preparation

- [ ] 앱 아이콘 제작
- [ ] 코드 서명 (Apple Developer)
- [ ] 공증 (Notarization)
- [ ] DMG 패키징

#### 6.8 Beta Release

- [ ] 베타 버전 배포
- [ ] 피드백 수집
- [ ] 버그 수정

### Deliverables

- Production-ready v1.0 릴리즈
- 배포 가능한 DMG 파일

---

## Post-MVP (Future)

다음 기능은 v1.0 이후 고려:

### v1.1

- [ ] 인라인 데이터 편집
- [ ] 테이블 생성/수정 UI
- [ ] Stored Procedure 지원

### v1.2

- [ ] 쿼리 템플릿/스니펫
- [ ] 데이터 시각화 (기본 차트)
- [ ] 다중 결과셋 탭

### v2.0

- [ ] PostgreSQL 지원
- [ ] SQLite 지원
- [ ] 스키마 비교 도구

---

## Milestone Summary

| Phase | Milestone             | Status         |
| ----- | --------------------- | -------------- |
| 0     | Project Setup         | 🔲 Not Started |
| 1     | Core Infrastructure   | 🔲 Not Started |
| 2     | Connection Management | 🔲 Not Started |
| 3     | Database Browser      | 🔲 Not Started |
| 4     | Query Editor          | 🔲 Not Started |
| 5     | AI Assistant          | 🔲 Not Started |
| 6     | Polish & Release      | 🔲 Not Started |
