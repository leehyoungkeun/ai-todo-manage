import { updateSession } from '@/lib/supabase/middleware';
import { type NextRequest } from 'next/server';

/**
 * Next.js Middleware
 * 모든 요청에서 Supabase 세션을 확인하고 갱신
 */
export const middleware = async (request: NextRequest) => {
  return await updateSession(request);
};

/**
 * Middleware가 실행될 경로 설정
 * 정적 파일과 API 라우트를 제외한 모든 경로
 */
export const config = {
  matcher: [
    /*
     * 다음으로 시작하는 경로를 제외한 모든 요청 경로에 적용:
     * - _next/static (정적 파일)
     * - _next/image (이미지 최적화 파일)
     * - favicon.ico (파비콘 파일)
     * - 공개 폴더의 파일들 (*.svg, *.png 등)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
