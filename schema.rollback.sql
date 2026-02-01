-- ============================================
-- AI Todo Manager - Rollback Script
-- ============================================
-- 이 스크립트는 schema.sql로 생성한 모든 변경사항을 되돌립니다.
-- 주의: 모든 데이터가 삭제됩니다!

-- ============================================
-- 1. 뷰 삭제
-- ============================================

drop view if exists public.todo_stats;

-- ============================================
-- 2. 함수 삭제
-- ============================================

drop function if exists public.toggle_todo_complete(uuid);
drop function if exists public.handle_updated_at();
drop function if exists public.handle_new_user();

-- ============================================
-- 3. 트리거 삭제
-- ============================================

drop trigger if exists handle_users_updated_at on public.users;
drop trigger if exists handle_todos_updated_at on public.todos;
drop trigger if exists on_auth_user_created on auth.users;

-- ============================================
-- 4. RLS 정책 삭제
-- ============================================

-- users 테이블 정책
drop policy if exists "Users can view own profile" on public.users;
drop policy if exists "Users can update own profile" on public.users;
drop policy if exists "Users can delete own profile" on public.users;

-- todos 테이블 정책
drop policy if exists "Users can view own todos" on public.todos;
drop policy if exists "Users can create own todos" on public.todos;
drop policy if exists "Users can update own todos" on public.todos;
drop policy if exists "Users can delete own todos" on public.todos;

-- ============================================
-- 5. 테이블 삭제 (CASCADE로 관련 인덱스도 함께 삭제)
-- ============================================

drop table if exists public.todos cascade;
drop table if exists public.users cascade;

-- ============================================
-- 완료!
-- ============================================
-- 롤백이 완료되었습니다.
-- 
-- 주의:
-- - 모든 테이블과 데이터가 삭제되었습니다
-- - Extensions는 삭제되지 않았습니다
-- - auth.users 테이블은 영향을 받지 않습니다
-- 
-- 다시 생성하려면 schema.sql을 실행하세요.
