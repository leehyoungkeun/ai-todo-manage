
# PRD (Product Requirements Document)
## AI 기반 할 일 관리 서비스

## 1. 개요
본 제품은 AI를 활용한 스마트 할 일(To-do) 관리 서비스로, 사용자가 자연어로 입력한 문장을 구조화된 할 일 데이터로 변환하고,
일/주 단위로 할 일을 분석·요약하여 생산성을 극대화하는 것을 목표로 한다.

---

## 2. 목표
- 직관적인 할 일 관리 UX 제공
- AI 기반 자동 할 일 생성 및 요약 기능 제공
- 개인 업무 생산성 향상

---

## 3. 주요 기능

### 3.1 사용자 인증
- 이메일/비밀번호 기반 회원가입 및 로그인
- Supabase Auth 사용
- 로그인 유지 (Session 관리)

### 3.2 할 일 관리 (CRUD)
- 할 일 생성(Create)
- 할 일 조회(Read)
- 할 일 수정(Update)
- 할 일 삭제(Delete)

#### 할 일 필드 정의
| 필드명 | 타입 | 설명 |
|---|---|---|
| id | uuid | 할 일 고유 ID |
| user_id | uuid | 사용자 ID |
| title | text | 할 일 제목 |
| description | text | 할 일 설명 |
| created_date | timestamp | 생성일 |
| due_date | timestamp | 마감일 |
| priority | enum | high / medium / low |
| category | text[] | 업무 / 개인 / 학습 등 |
| completed | boolean | 완료 여부 |

### 3.3 검색 / 필터 / 정렬
- 검색 : title, description 대상
- 필터
  - 우선순위
  - 카테고리
  - 진행 상태 (진행중 / 완료 / 지연)
- 정렬
  - 우선순위순
  - 마감일순
  - 생성일순

### 3.4 AI 할 일 생성
- 자연어 입력 → 구조화된 Todo 데이터 생성
- Google Gemini API 활용

**입력 예시**
> 내일 오전 10시에 팀 회의 준비

**출력 예시**
```json
{
  "title": "팀 회의 준비",
  "description": "내일 오전 10시에 있을 팀 회의를 위해 자료를 준비합니다.",
  "created_date": "YYYY-MM-DD HH:MM",
  "due_date": "YYYY-MM-DD HH:MM",
  "priority": "high",
  "category": ["업무"],
  "completed": false
}
```

### 3.5 AI 요약 및 분석
- 버튼 클릭 기반 실행

#### 일일 요약
- 오늘 완료된 할 일
- 미완료 작업 요약

#### 주간 요약
- 주간 전체 작업 수
- 완료율
- 주요 카테고리 분석

---

## 4. 화면 구성

### 4.1 로그인 / 회원가입
- 이메일 입력
- 비밀번호 입력
- 로그인 / 회원가입 버튼

### 4.2 할 일 관리 메인 화면
- 상단 : 검색창, 필터, 정렬
- 중앙 : 할 일 목록
- 하단 / 플로팅 버튼 : 할 일 추가
- AI 버튼
  - AI 할 일 생성
  - AI 요약 및 분석

### 4.3 통계 및 분석 (확장)
- 주간 활동 그래프
- 완료율 차트
- 카테고리별 비율 시각화

---

## 5. 기술 스택

### Frontend
- Next.js (App Router)
- Tailwind CSS
- shadcn/ui

### Backend / BaaS
- Supabase
  - Auth
  - PostgreSQL
  - Row Level Security (RLS)

### AI
- Google Gemini API (AI SDK)

---

## 6. 데이터베이스 구조 (Supabase)

### users
- Supabase Auth 기본 테이블 사용

### todos
```sql
create table todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  title text not null,
  description text,
  created_date timestamp default now(),
  due_date timestamp,
  priority text check (priority in ('high','medium','low')),
  category text[],
  completed boolean default false
);
```

### RLS 정책
- user_id = auth.uid() 조건으로 CRUD 제한

---

## 7. 비기능 요구사항
- 모바일/PC 반응형 지원
- API 응답 1초 이내
- AI 요청 실패 시 예외 처리

---

## 8. 향후 확장
- 캘린더 연동
- 알림 기능
- 팀 단위 할 일 공유
