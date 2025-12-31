# Sequel Bee - Product Requirements Document

## 1. Executive Summary

### 1.1 Product Vision

Sequel Bee는 macOS용 MySQL 데이터베이스 클라이언트 애플리케이션입니다. Sequel Ace의 핵심 기능을 현대적인 기술 스택으로 재구현하고, AI 기반 자연어 쿼리 기능을 추가하여 개발자의 데이터베이스 작업 생산성을 향상시킵니다.

### 1.2 Target Users

- Backend 개발자
- Data Analyst
- DevOps 엔지니어
- 데이터베이스 관리자

### 1.3 Success Metrics

- 연결 설정 시간 < 30초
- 쿼리 실행 및 결과 표시 < 2초 (10,000 rows 기준)
- AI 쿼리 생성 정확도 > 90%

---

## 2. Problem Statement

### 2.1 Current Pain Points

- **Sequel Ace**: macOS 전용이지만 유지보수 활발하지 않음
- **TablePlus**: 유료 라이선스 필요
- **MySQL Workbench**: 무겁고 복잡한 UI
- **DBeaver**: Java 기반으로 리소스 사용량 높음

### 2.2 Opportunity

- 가볍고 빠른 네이티브 앱 (Tauri + Rust)
- AI 기반 자연어 → SQL 변환으로 쿼리 작성 생산성 향상
- 현대적인 UI/UX

---

## 3. User Personas

### 3.1 Backend Developer (주 타겟)

- **니즈**: 빠른 데이터 조회, 쿼리 테스트, 스키마 확인
- **사용 패턴**: 하루 수십 회 접속, 단순 SELECT 위주
- **Pain Point**: 복잡한 JOIN 쿼리 작성 시 시간 소요

### 3.2 Data Analyst

- **니즈**: 데이터 탐색, 복잡한 집계 쿼리
- **사용 패턴**: 장시간 연결, 대용량 결과 조회
- **Pain Point**: 쿼리 작성에 SQL 지식 필요

### 3.3 DevOps Engineer

- **니즈**: SSH 터널을 통한 원격 DB 접근, 다중 서버 관리
- **사용 패턴**: 간헐적 접속, 주로 모니터링
- **Pain Point**: 연결 설정 복잡

---

## 4. Functional Requirements

### 4.1 Connection Management (P0 - MVP)

| ID        | Requirement | Description                      |
| --------- | ----------- | -------------------------------- |
| FR-CM-001 | 연결 생성   | 새로운 MySQL 연결 정보 생성      |
| FR-CM-002 | 연결 수정   | 기존 연결 정보 수정              |
| FR-CM-003 | 연결 삭제   | 연결 정보 삭제                   |
| FR-CM-004 | 폴더 구조   | 연결을 폴더로 그룹화             |
| FR-CM-005 | 라벨링      | 연결에 색상 라벨 지정            |
| FR-CM-006 | SSH 터널링  | SSH를 통한 터널 연결 지원        |
| FR-CM-007 | 보안 저장   | 비밀번호를 macOS Keychain에 저장 |
| FR-CM-008 | 연결 테스트 | 저장 전 연결 유효성 검증         |
| FR-CM-009 | 최근 연결   | 최근 사용 연결 빠른 접근         |

### 4.2 Database Browser (P0 - MVP)

| ID        | Requirement   | Description                             |
| --------- | ------------- | --------------------------------------- |
| FR-DB-001 | Database 목록 | 서버의 모든 데이터베이스 표시           |
| FR-DB-002 | Database 선택 | 작업할 데이터베이스 선택/전환           |
| FR-DB-003 | Table 목록    | 선택된 DB의 테이블 목록 표시            |
| FR-DB-004 | Structure 탭  | 테이블 구조 (컬럼, 타입, 제약조건) 표시 |
| FR-DB-005 | Index 조회    | 테이블 인덱스 정보 표시                 |
| FR-DB-006 | FK 조회       | Foreign Key 관계 표시                   |
| FR-DB-007 | Contents 탭   | 테이블 데이터 페이지네이션 조회         |
| FR-DB-008 | 필터링        | 데이터 필터/검색 기능                   |
| FR-DB-009 | 정렬          | 컬럼별 정렬 기능                        |

### 4.3 Query Editor (P0 - MVP)

| ID        | Requirement   | Description                       |
| --------- | ------------- | --------------------------------- |
| FR-QE-001 | 구문 강조     | SQL 문법 하이라이팅               |
| FR-QE-002 | 자동 완성     | 테이블명, 컬럼명, 키워드 자동완성 |
| FR-QE-003 | 쿼리 실행     | SQL 쿼리 실행                     |
| FR-QE-004 | 결과 표시     | 쿼리 결과를 테이블 형태로 표시    |
| FR-QE-005 | 결과 내보내기 | CSV, JSON 형식으로 내보내기       |
| FR-QE-006 | 쿼리 히스토리 | 실행한 쿼리 이력 저장             |
| FR-QE-007 | 다중 탭       | 여러 쿼리 탭 동시 작업            |
| FR-QE-008 | 단축키        | Cmd+Enter로 실행 등               |

### 4.4 AI Query Assistant (P1 - Post MVP)

| ID        | Requirement | Description                  |
| --------- | ----------- | ---------------------------- |
| FR-AI-001 | 자연어 입력 | 자연어로 원하는 쿼리 설명    |
| FR-AI-002 | 스키마 인식 | 현재 DB 스키마 컨텍스트 활용 |
| FR-AI-003 | SQL 생성    | 자연어를 SQL로 변환          |
| FR-AI-004 | 쿼리 설명   | 생성된 SQL에 대한 설명 제공  |
| FR-AI-005 | 최적화 제안 | 쿼리 최적화 방안 제안        |

---

## 5. Non-Functional Requirements

| ID      | Requirement | Target                               |
| ------- | ----------- | ------------------------------------ |
| NFR-001 | 성능        | 10,000 rows 결과 표시 < 2초          |
| NFR-002 | 보안        | 모든 credential Keychain 암호화 저장 |
| NFR-003 | 사용성      | 연결 설정 3단계 이내 완료            |
| NFR-004 | 안정성      | 연결 끊김 시 자동 재연결 시도        |
| NFR-005 | 메모리      | 유휴 시 RAM 사용량 < 200MB           |

---

## 6. Out of Scope (v1.0)

다음 기능은 v1.0에서 제외:

- Windows/Linux 지원
- PostgreSQL, SQLite 등 다른 DB 지원
- 데이터 시각화 (차트, 그래프)
- 스키마 비교/동기화
- 데이터 인라인 편집
- 저장 프로시저 에디터

---

## 7. UI/UX 개요

### 7.1 Main Layout

```
┌─────────────────────────────────────────────────────────┐
│  Toolbar                                                │
├────────────┬────────────────────────────────────────────┤
│            │                                            │
│  Sidebar   │           Main Content Area                │
│            │                                            │
│  - 연결    │  - Database Browser                        │
│  - 폴더    │  - Query Editor                            │
│  - 테이블  │  - AI Assistant                            │
│            │                                            │
└────────────┴────────────────────────────────────────────┘
```

### 7.2 Theme

- Light/Dark 모드 지원
- macOS 네이티브 look & feel

---

## 8. Appendix

### 8.1 Glossary

- **SSH Tunneling**: SSH 연결을 통해 원격 DB에 보안 접속하는 방식
- **Keychain**: macOS의 보안 자격 증명 저장소

### 8.2 References

- [Sequel Ace](https://sequel-ace.com/)
- [TablePlus](https://tableplus.com/)
- [Tauri Documentation](https://tauri.app/)
