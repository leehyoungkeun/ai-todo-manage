import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

/**
 * Supabase Auth 콜백 라우트
 * 이메일 인증 후 리디렉션 처리
 */
export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const origin = requestUrl.origin;
  const next = requestUrl.searchParams.get('next') || '/';

  if (code) {
    const supabase = await createClient();
    
    // 인증 코드를 세션으로 교환
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    
    if (error) {
      console.error('Auth callback error:', error);
      // 오류 발생 시 로그인 페이지로 리디렉션 (오류 메시지 포함)
      return NextResponse.redirect(
        `${origin}/login?error=이메일_인증에_실패했습니다`
      );
    }
    
    // 성공 시 next 파라미터로 이동 (없으면 메인 페이지)
    return NextResponse.redirect(`${origin}${next}`);
  }

  // code가 없는 경우 로그인 페이지로
  return NextResponse.redirect(`${origin}/login?error=잘못된_인증_링크입니다`);
}
