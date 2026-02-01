-- ============================================
-- AI Todo Manager - Supabase Database Schema
-- ============================================
-- 이 스키마는 PRD 문서를 기반으로 작성되었습니다.
-- Supabase SQL Editor에서 실행하세요.

-- ============================================
-- 1. Extensions 활성화
-- ============================================

-- UUID 생성을 위한 확장
create extension if not exists "uuid-ossp";

-- ============================================
-- 2. public.users 테이블 생성
-- ============================================
-- auth.users와 연결되는 사용자 프로필 테이블

create table if not exists public.users (
  -- Primary Key: auth.users의 id와 동일
  id uuid primary key references auth.users(id) on delete cascade,
  
  -- 사용자 정보
  email text unique not null,
  name text,
  avatar_url text,
  
  -- 메타데이터
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- users 테이블 코멘트
comment on table public.users is '사용자 프로필 정보를 저장하는 테이블';
comment on column public.users.id is 'auth.users의 id와 동일한 사용자 고유 ID';
comment on column public.users.email is '사용자 이메일 (auth.users와 동기화)';
comment on column public.users.name is '사용자 이름';
comment on column public.users.avatar_url is '프로필 이미지 URL';

-- ============================================
-- 3. public.todos 테이블 생성
-- ============================================
-- 할 일 관리 테이블 (PRD 문서 기준)

create table if not exists public.todos (
  -- Primary Key
  id uuid primary key default gen_random_uuid(),
  
  -- Foreign Key: users 테이블 참조
  user_id uuid references public.users(id) on delete cascade not null,
  
  -- 할 일 정보
  title text not null,
  description text,
  
  -- 날짜 정보
  created_date timestamp with time zone default timezone('utc'::text, now()) not null,
  due_date timestamp with time zone,
  
  -- 우선순위 (high / medium / low)
  priority text check (priority in ('high', 'medium', 'low')) not null default 'medium',
  
  -- 카테고리 (배열)
  category text[] not null default '{}',
  
  -- 완료 여부
  completed boolean not null default false,
  
  -- 메타데이터
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- todos 테이블 코멘트
comment on table public.todos is '사용자별 할 일을 관리하는 테이블';
comment on column public.todos.id is '할 일 고유 ID';
comment on column public.todos.user_id is '할 일을 생성한 사용자 ID';
comment on column public.todos.title is '할 일 제목';
comment on column public.todos.description is '할 일 상세 설명';
comment on column public.todos.created_date is '생성일시';
comment on column public.todos.due_date is '마감일시';
comment on column public.todos.priority is '우선순위 (high, medium, low)';
comment on column public.todos.category is '카테고리 목록 (배열)';
comment on column public.todos.completed is '완료 여부';

-- ============================================
-- 4. 인덱스 생성
-- ============================================

-- users 테이블 인덱스
create index if not exists users_email_idx on public.users(email);

-- todos 테이블 인덱스
create index if not exists todos_user_id_idx on public.todos(user_id);
create index if not exists todos_created_date_idx on public.todos(created_date desc);
create index if not exists todos_due_date_idx on public.todos(due_date);
create index if not exists todos_priority_idx on public.todos(priority);
create index if not exists todos_completed_idx on public.todos(completed);
create index if not exists todos_category_idx on public.todos using gin(category);

-- 복합 인덱스 (자주 사용되는 쿼리 최적화)
create index if not exists todos_user_completed_idx on public.todos(user_id, completed);
create index if not exists todos_user_priority_idx on public.todos(user_id, priority);

-- ============================================
-- 5. 트리거 함수 생성
-- ============================================

-- updated_at 자동 갱신 함수
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security definer
as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$;

-- ============================================
-- 6. 트리거 생성
-- ============================================

-- users 테이블 updated_at 자동 갱신
create trigger handle_users_updated_at
  before update on public.users
  for each row
  execute function public.handle_updated_at();

-- todos 테이블 updated_at 자동 갱신
create trigger handle_todos_updated_at
  before update on public.todos
  for each row
  execute function public.handle_updated_at();

-- ============================================
-- 7. 신규 사용자 자동 생성 트리거
-- ============================================

-- auth.users에 사용자가 생성되면 자동으로 public.users에도 생성
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.users (id, email, name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

-- auth.users에 트리거 생성
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ============================================
-- 8. Row Level Security (RLS) 활성화
-- ============================================

-- users 테이블 RLS 활성화
alter table public.users enable row level security;

-- todos 테이블 RLS 활성화
alter table public.todos enable row level security;

-- ============================================
-- 9. RLS 정책 생성 - users 테이블
-- ============================================

-- users 테이블: 본인의 프로필만 조회 가능
create policy "Users can view own profile"
  on public.users
  for select
  using (auth.uid() = id);

-- users 테이블: 본인의 프로필만 수정 가능
create policy "Users can update own profile"
  on public.users
  for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- users 테이블: 본인의 프로필만 삭제 가능
create policy "Users can delete own profile"
  on public.users
  for delete
  using (auth.uid() = id);

-- ============================================
-- 10. RLS 정책 생성 - todos 테이블
-- ============================================

-- todos 테이블: 본인의 할 일만 조회 가능
create policy "Users can view own todos"
  on public.todos
  for select
  using (auth.uid() = user_id);

-- todos 테이블: 본인의 할 일만 생성 가능
create policy "Users can create own todos"
  on public.todos
  for insert
  with check (auth.uid() = user_id);

-- todos 테이블: 본인의 할 일만 수정 가능
create policy "Users can update own todos"
  on public.todos
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- todos 테이블: 본인의 할 일만 삭제 가능
create policy "Users can delete own todos"
  on public.todos
  for delete
  using (auth.uid() = user_id);

-- ============================================
-- 11. 샘플 데이터 (선택사항)
-- ============================================
-- 개발 환경에서 테스트용으로 사용
-- 운영 환경에서는 이 섹션을 제거하거나 주석 처리하세요

-- 샘플 데이터는 실제 사용자를 생성한 후에 추가하세요
-- insert into public.todos (user_id, title, description, priority, category, due_date) values
--   (
--     'your-user-id-here',
--     '프로젝트 기획서 작성',
--     'AI Todo Manager 프로젝트의 상세 기획서를 작성합니다.',
--     'high',
--     ARRAY['업무', '기획'],
--     now() + interval '5 days'
--   );

-- ============================================
-- 12. 유용한 뷰 (View) 생성
-- ============================================

-- 사용자별 할 일 통계 뷰
create or replace view public.todo_stats as
select
  user_id,
  count(*) as total_todos,
  count(*) filter (where completed = true) as completed_todos,
  count(*) filter (where completed = false) as pending_todos,
  count(*) filter (where completed = false and due_date < now()) as overdue_todos,
  count(*) filter (where priority = 'high') as high_priority_todos,
  count(*) filter (where priority = 'medium') as medium_priority_todos,
  count(*) filter (where priority = 'low') as low_priority_todos
from public.todos
group by user_id;

-- 뷰에도 RLS 적용
alter view public.todo_stats set (security_invoker = on);

comment on view public.todo_stats is '사용자별 할 일 통계 정보';

-- ============================================
-- 13. 저장 프로시저 (선택사항)
-- ============================================

-- 할 일 완료 토글 함수
create or replace function public.toggle_todo_complete(todo_id uuid)
returns public.todos
language plpgsql
security definer
as $$
declare
  updated_todo public.todos;
begin
  update public.todos
  set completed = not completed
  where id = todo_id and user_id = auth.uid()
  returning * into updated_todo;
  
  return updated_todo;
end;
$$;

comment on function public.toggle_todo_complete is '할 일의 완료 상태를 토글합니다';

-- ============================================
-- 완료!
-- ============================================
-- 스키마 생성이 완료되었습니다.
-- 
-- 다음 단계:
-- 1. Supabase Dashboard → SQL Editor에서 이 파일을 실행하세요
-- 2. Authentication → Users에서 테스트 사용자를 생성하세요
-- 3. Table Editor에서 테이블이 정상적으로 생성되었는지 확인하세요
-- 4. RLS 정책이 활성화되었는지 확인하세요
-- 
-- 테스트 쿼리:
-- select * from public.users;
-- select * from public.todos;
-- select * from public.todo_stats;
