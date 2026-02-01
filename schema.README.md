# Supabase 데이터베이스 스키마 가이드

이 문서는 `schema.sql` 파일의 사용 방법을 안내합니다.

## 📋 개요

이 스키마는 AI Todo Manager 프로젝트의 PRD 문서를 기반으로 작성되었습니다.

### 포함된 내용

- ✅ `public.users` 테이블 (사용자 프로필)
- ✅ `public.todos` 테이블 (할 일 관리)
- ✅ Row Level Security (RLS) 정책
- ✅ 인덱스 최적화
- ✅ 자동 트리거 (updated_at, 신규 사용자)
- ✅ 통계 뷰 (todo_stats)
- ✅ 유용한 함수 (toggle_todo_complete)

## 🚀 설치 방법

### 1. Supabase 프로젝트 생성

1. [Supabase 대시보드](https://supabase.com/dashboard)에 접속
2. "New Project" 클릭
3. 프로젝트 이름, 비밀번호, 리전 설정
4. 프로젝트 생성 대기 (약 2분)

### 2. SQL 스키마 실행

1. Supabase 대시보드에서 **SQL Editor** 메뉴로 이동
2. **New Query** 클릭
3. `schema.sql` 파일의 전체 내용을 복사하여 붙여넣기
4. **Run** 버튼 클릭 (또는 Ctrl/Cmd + Enter)
5. 성공 메시지 확인

### 3. 테이블 확인

1. **Table Editor** 메뉴로 이동
2. 다음 테이블이 생성되었는지 확인:
   - `users`
   - `todos`

## 📊 테이블 구조

### public.users

사용자 프로필 정보를 저장하는 테이블

| 컬럼명 | 타입 | 설명 |
|---|---|---|
| `id` | uuid | Primary Key (auth.users.id와 동일) |
| `email` | text | 사용자 이메일 |
| `name` | text | 사용자 이름 |
| `avatar_url` | text | 프로필 이미지 URL |
| `created_at` | timestamp | 생성일시 |
| `updated_at` | timestamp | 수정일시 (자동 갱신) |

### public.todos

할 일 관리 테이블

| 컬럼명 | 타입 | 설명 |
|---|---|---|
| `id` | uuid | Primary Key |
| `user_id` | uuid | Foreign Key (users.id) |
| `title` | text | 할 일 제목 (필수) |
| `description` | text | 할 일 설명 (선택) |
| `created_date` | timestamp | 생성일시 |
| `due_date` | timestamp | 마감일시 (선택) |
| `priority` | text | 우선순위 (high/medium/low) |
| `category` | text[] | 카테고리 배열 |
| `completed` | boolean | 완료 여부 |
| `updated_at` | timestamp | 수정일시 (자동 갱신) |

## 🔒 Row Level Security (RLS)

모든 테이블에 RLS가 활성화되어 있습니다.

### users 테이블 정책

- ✅ **조회**: 본인의 프로필만 조회 가능
- ✅ **수정**: 본인의 프로필만 수정 가능
- ✅ **삭제**: 본인의 프로필만 삭제 가능

### todos 테이블 정책

- ✅ **조회**: 본인의 할 일만 조회 가능
- ✅ **생성**: 본인의 할 일만 생성 가능
- ✅ **수정**: 본인의 할 일만 수정 가능
- ✅ **삭제**: 본인의 할 일만 삭제 가능

## 🔄 자동 트리거

### 1. updated_at 자동 갱신

`users`와 `todos` 테이블의 레코드가 수정될 때마다 `updated_at` 컬럼이 자동으로 현재 시간으로 갱신됩니다.

### 2. 신규 사용자 자동 생성

`auth.users`에 새 사용자가 생성되면 자동으로 `public.users`에도 프로필 레코드가 생성됩니다.

```sql
-- 트리거 동작 예시
-- 1. 사용자 회원가입
-- 2. auth.users에 레코드 생성
-- 3. 트리거 실행
-- 4. public.users에 자동으로 프로필 생성
```

## 📈 통계 뷰

### todo_stats

사용자별 할 일 통계를 확인할 수 있는 뷰

```sql
select * from todo_stats;
```

**제공 정보:**
- 전체 할 일 개수
- 완료된 할 일 개수
- 진행중인 할 일 개수
- 지연된 할 일 개수
- 우선순위별 할 일 개수

## 🛠️ 유용한 함수

### toggle_todo_complete

할 일의 완료 상태를 토글합니다.

```sql
-- 사용 예시
select * from toggle_todo_complete('할일ID');
```

## 💡 사용 예제

### 1. 할 일 생성

```sql
insert into public.todos (user_id, title, description, priority, category, due_date)
values (
  auth.uid(),  -- 현재 로그인한 사용자 ID
  '프로젝트 기획서 작성',
  '상세한 기획서를 작성합니다',
  'high',
  ARRAY['업무', '기획'],
  now() + interval '5 days'
);
```

### 2. 할 일 조회

```sql
-- 전체 조회
select * from public.todos
where user_id = auth.uid()
order by created_date desc;

-- 완료되지 않은 할 일만
select * from public.todos
where user_id = auth.uid()
  and completed = false
order by due_date asc;

-- 높은 우선순위만
select * from public.todos
where user_id = auth.uid()
  and priority = 'high'
order by due_date asc;
```

### 3. 할 일 수정

```sql
-- 완료 처리
update public.todos
set completed = true
where id = '할일ID'
  and user_id = auth.uid();

-- 마감일 변경
update public.todos
set due_date = '2024-02-01 10:00:00'
where id = '할일ID'
  and user_id = auth.uid();
```

### 4. 할 일 삭제

```sql
delete from public.todos
where id = '할일ID'
  and user_id = auth.uid();
```

### 5. 통계 조회

```sql
-- 내 할 일 통계
select * from public.todo_stats
where user_id = auth.uid();
```

## 🔍 테스트 방법

### 1. 사용자 생성

Supabase Dashboard → **Authentication** → **Users** → **Add user**

### 2. 테스트 데이터 삽입

SQL Editor에서 다음 쿼리 실행:

```sql
-- 본인의 user_id로 변경하세요
insert into public.todos (user_id, title, description, priority, category, due_date)
values
  (
    'your-user-id',
    '프로젝트 기획서 작성',
    'AI Todo Manager 프로젝트 기획',
    'high',
    ARRAY['업무', '기획'],
    now() + interval '5 days'
  ),
  (
    'your-user-id',
    '운동하기',
    '헬스장에서 1시간 운동',
    'medium',
    ARRAY['건강', '개인'],
    now() + interval '1 day'
  );
```

### 3. RLS 정책 확인

다른 사용자의 데이터에 접근 시도 (실패해야 정상):

```sql
-- 다른 사용자의 할 일 조회 시도 (결과가 비어있어야 함)
select * from public.todos
where user_id != auth.uid();
```

## ⚠️ 주의사항

1. **운영 환경 배포 전**
   - 샘플 데이터 섹션(11번)을 제거하거나 주석 처리하세요
   - 백업 정책을 설정하세요

2. **RLS 정책**
   - 모든 테이블에 RLS가 활성화되어 있습니다
   - 관리자 권한이 필요한 경우 별도 정책을 추가하세요

3. **인덱스**
   - 자주 사용되는 쿼리 패턴에 맞춰 인덱스가 생성되어 있습니다
   - 필요에 따라 추가 인덱스를 생성하세요

## 🔧 문제 해결

### 테이블이 생성되지 않는 경우

1. SQL Editor에서 오류 메시지를 확인하세요
2. Extensions (uuid-ossp)가 활성화되었는지 확인하세요
3. 권한이 충분한지 확인하세요

### RLS 정책이 작동하지 않는 경우

```sql
-- RLS 활성화 확인
select tablename, rowsecurity 
from pg_tables 
where schemaname = 'public';

-- 정책 확인
select * from pg_policies 
where schemaname = 'public';
```

### 트리거가 작동하지 않는 경우

```sql
-- 트리거 확인
select * from pg_trigger 
where tgname like 'handle_%';
```

## 📚 참고 자료

- [Supabase 공식 문서](https://supabase.com/docs)
- [PostgreSQL 문서](https://www.postgresql.org/docs/)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)

## 🆘 지원

문제가 발생하면 다음을 확인하세요:
1. Supabase Dashboard의 Logs 메뉴
2. SQL Editor의 오류 메시지
3. RLS 정책 설정

---

생성일: 2026-01-31
버전: 1.0.0
