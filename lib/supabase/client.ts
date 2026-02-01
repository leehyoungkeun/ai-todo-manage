import { createBrowserClient } from '@supabase/ssr';

/**
 * 클라이언트 컴포넌트용 Supabase 클라이언트 생성
 * 'use client' 디렉티브가 있는 컴포넌트에서 사용
 */
export const createClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  // 환경 변수 검증
  if (!supabaseUrl) {
    console.error('NEXT_PUBLIC_SUPABASE_URL 환경 변수가 설정되지 않았습니다.');
    throw new Error('Supabase URL이 설정되지 않았습니다. .env.local 파일을 확인해주세요.');
  }

  if (!supabaseKey) {
    console.error('NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY 환경 변수가 설정되지 않았습니다.');
    throw new Error('Supabase API Key가 설정되지 않았습니다. .env.local 파일을 확인해주세요.');
  }

  return createBrowserClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: 'pkce',
    },
  });
};
