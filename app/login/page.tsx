'use client';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createClient } from '@/lib/supabase/client';
import { AlertCircle, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * 로그인 페이지 컴포넌트
 * Supabase Auth를 사용한 이메일/비밀번호 기반 로그인
 */
export default function LoginPage() {
  const router = useRouter();
  
  // 폼 상태
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // UI 상태
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  /**
   * 이미 로그인된 사용자 체크
   * 로그인된 경우 메인 페이지로 리다이렉트
   */
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        
        if (user) {
          console.log('[로그인 페이지] 이미 로그인됨 - 메인 페이지로 이동:', user.email);
          window.location.href = '/';
        }
      } catch (error) {
        console.error('[로그인 페이지] 인증 확인 오류:', error);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuth();
  }, []);

  /**
   * 로그인 폼 제출 핸들러
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    // 유효성 검사
    if (!email.trim()) {
      setError('이메일을 입력해주세요.');
      return;
    }

    if (!password) {
      setError('비밀번호를 입력해주세요.');
      return;
    }

    // 이메일 형식 검사
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('올바른 이메일 형식이 아닙니다.');
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();

      // Supabase Auth 로그인
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        // Supabase 오류 메시지를 한글로 변환 (이메일 인증 체크 완전 제거)
        let errorMessage = '로그인에 실패했습니다.';
        
        // 이메일 확인 에러는 완전히 무시하고 일반 로그인 실패로 처리
        if (signInError.message.includes('Email not confirmed') || 
            signInError.message.includes('email_not_confirmed')) {
          // 이메일 확인 에러를 무시하고 일반 에러로 처리
          errorMessage = '이메일 또는 비밀번호가 올바르지 않습니다.';
          console.warn('[로그인] 이메일 확인 에러 무시됨:', signInError.message);
        } else if (signInError.message.includes('Invalid login credentials')) {
          errorMessage = '이메일 또는 비밀번호가 올바르지 않습니다.';
        } else if (signInError.message.includes('Invalid email')) {
          errorMessage = '올바른 이메일 형식이 아닙니다.';
        } else if (signInError.message.includes('User not found')) {
          errorMessage = '등록되지 않은 이메일입니다.';
        } else if (process.env.NODE_ENV === 'development') {
          // 개발 환경에서도 이메일 확인 에러는 숨김
          if (!signInError.message.includes('Email not confirmed') && 
              !signInError.message.includes('email_not_confirmed')) {
            errorMessage = `로그인 실패: ${signInError.message}`;
          } else {
            errorMessage = '이메일 또는 비밀번호가 올바르지 않습니다.';
          }
        }
        
        throw new Error(errorMessage);
      }

      // 로그인 성공
      console.log('[로그인] 성공! 사용자:', data.user?.email);
      console.log('[로그인] 세션 ID:', data.session?.access_token?.substring(0, 20) + '...');
      
      setSuccess(true);
      
      // 세션이 완전히 저장될 때까지 충분히 대기 후 메인 페이지로 이동
      setTimeout(() => {
        console.log('[로그인] 메인 페이지로 이동합니다...');
        window.location.href = '/';
      }, 2000);
      
    } catch (err) {
      console.error('로그인 오류:', err);
      
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('로그인에 실패했습니다. 잠시 후 다시 시도해주세요.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // 인증 확인 중일 때 로딩 화면 표시
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary">
            <div className="w-8 h-8 border-4 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
          </div>
          <p className="text-muted-foreground">확인 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 p-4">
      <div className="w-full max-w-md">
        {/* 로고 및 서비스 소개 */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary mb-4 shadow-lg">
            <Sparkles className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            AI Todo Manager
          </h1>
          <p className="text-muted-foreground">
            AI가 도와주는 스마트 할 일 관리 서비스
          </p>
        </div>

        {/* 로그인 카드 */}
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle>로그인</CardTitle>
            <CardDescription>
              계정에 로그인하여 할 일을 관리하세요
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {/* 성공 메시지 */}
              {success && (
                <Alert className="bg-accent/10 border-accent/20">
                  <CheckCircle2 className="h-4 w-4 text-accent" />
                  <AlertDescription className="text-accent-foreground">
                    로그인 성공! 잠시 후 메인 페이지로 이동합니다...
                  </AlertDescription>
                </Alert>
              )}

              {/* 오류 메시지 */}
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* 이메일 입력 */}
              <div className="space-y-2">
                <Label htmlFor="email">
                  이메일 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="example@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading || success}
                  required
                  autoComplete="email"
                  className="transition-all"
                />
              </div>

              {/* 비밀번호 입력 */}.
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">
                    비밀번호 <span className="text-destructive">*</span>
                  </Label>
                  <Link
                    href="/forgot-password"
                    className="text-sm text-primary hover:underline"
                    tabIndex={-1}
                  >
                    비밀번호 찾기
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading || success}
                  required
                  autoComplete="current-password"
                  className="transition-all"
                />
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-4">
              {/* 로그인 버튼 */}
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || success}
                size="lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    로그인 중...
                  </>
                ) : success ? (
                  <>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    로그인 성공
                  </>
                ) : (
                  '로그인'
                )}
              </Button>

              {/* 회원가입 링크 */}
              <div className="text-center text-sm text-muted-foreground">
                아직 계정이 없으신가요?{' '}
                <Link
                  href="/signup"
                  className="text-primary font-medium hover:underline"
                >
                  회원가입
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>

        {/* 서비스 특징 */}
        <div className="mt-8 text-center space-y-3">
          <p className="text-sm text-muted-foreground">
            AI Todo Manager의 특별한 기능
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <div className="w-1.5 h-1.5 rounded-full bg-primary" />
              AI 자동 할 일 생성
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <div className="w-1.5 h-1.5 rounded-full bg-secondary" />
              일일/주간 요약
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <div className="w-1.5 h-1.5 rounded-full bg-accent" />
              생산성 분석
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
