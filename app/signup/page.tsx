'use client';

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createClient } from '@/lib/supabase/client';
import { AlertCircle, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * 회원가입 페이지 컴포넌트
 * Supabase Auth를 사용한 이메일/비밀번호 기반 회원가입
 */
export default function SignupPage() {
  const router = useRouter();
  
  // 폼 상태
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [name, setName] = useState('');
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  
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
          console.log('[회원가입 페이지] 이미 로그인됨 - 메인 페이지로 이동:', user.email);
          window.location.href = '/';
        }
      } catch (error) {
        console.error('[회원가입 페이지] 인증 확인 오류:', error);
      } finally {
        setIsCheckingAuth(false);
      }
    };

    checkAuth();
  }, []);

  /**
   * 비밀번호 강도 확인
   */
  const getPasswordStrength = (pwd: string): { level: number; text: string; color: string } => {
    if (!pwd) return { level: 0, text: '', color: '' };
    
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (pwd.length >= 12) strength++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength++;
    if (/[0-9]/.test(pwd)) strength++;
    if (/[^a-zA-Z0-9]/.test(pwd)) strength++;

    if (strength <= 2) {
      return { level: 1, text: '약함', color: 'text-destructive' };
    } else if (strength <= 3) {
      return { level: 2, text: '보통', color: 'text-amber-500' };
    } else {
      return { level: 3, text: '강함', color: 'text-accent' };
    }
  };

  const passwordStrength = getPasswordStrength(password);

  // 인증 확인 중일 때 로딩 화면 표시
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-secondary/5">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary">
            <div className="w-8 h-8 border-4 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
          </div>
          <p className="text-muted-foreground">확인 중...</p>
        </div>
      </div>
    );
  }

  /**
   * 회원가입 폼 제출 핸들러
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

    // 이메일 형식 검사
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('올바른 이메일 형식이 아닙니다.');
      return;
    }

    if (!password) {
      setError('비밀번호를 입력해주세요.');
      return;
    }

    if (password.length < 8) {
      setError('비밀번호는 최소 8자 이상이어야 합니다.');
      return;
    }

    if (password !== passwordConfirm) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }

    if (!agreeToTerms) {
      setError('서비스 이용약관에 동의해주세요.');
      return;
    }

    setIsLoading(true);

    try {
      const supabase = createClient();

      // Supabase Auth 회원가입 (이메일 확인 없이 자동 로그인)
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name || email.split('@')[0], // 이름이 없으면 이메일 앞부분 사용
          },
          // 이메일 확인 및 전송 완전 비활성화
          emailRedirectTo: undefined,
        },
      });

      // rate limit 에러가 발생해도 사용자가 생성되었을 수 있음
      // 사용자가 생성되었다면 (data.user가 존재) 로그인 시도
      const createdUser = data?.user;
      if (createdUser && (signUpError?.message?.includes('rate limit') || 
                         signUpError?.message?.includes('email rate limit'))) {
        const userEmail = createdUser.email || email;
        console.warn('[회원가입] 이메일 전송 한도 초과, 하지만 사용자는 생성됨. 로그인 시도:', userEmail);
        
        // 생성된 사용자로 자동 로그인 시도
        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) {
          console.error('[회원가입] 자동 로그인 실패:', signInError);
          // 로그인 실패해도 사용자는 생성되었으므로 로그인 페이지로 안내
          setSuccess(true);
          setTimeout(() => {
            router.push('/login');
          }, 2000);
          return;
        }

        // 자동 로그인 성공
        console.log('[회원가입] 자동 로그인 성공:', signInData.user?.email);
        setSuccess(true);
        setTimeout(() => {
          router.push('/');
        }, 1500);
        return;
      }

      if (signUpError) {
        // Supabase 오류 메시지를 한글로 변환
        let errorMessage = '회원가입에 실패했습니다.';
        
        if (signUpError.message.includes('User already registered')) {
          errorMessage = '이미 가입된 이메일 주소입니다.';
        } else if (signUpError.message.includes('Invalid email')) {
          errorMessage = '올바른 이메일 형식이 아닙니다.';
        } else if (signUpError.message.includes('Password should be at least')) {
          errorMessage = '비밀번호는 최소 6자 이상이어야 합니다.';
        } else if (signUpError.message.includes('Unable to validate email')) {
          errorMessage = '이메일 형식을 확인할 수 없습니다.';
        } else if (signUpError.message.includes('Signups not allowed')) {
          errorMessage = '현재 회원가입이 제한되어 있습니다. 관리자에게 문의하세요.';
        } else if (signUpError.message.includes('rate limit') || 
                   signUpError.message.includes('email rate limit')) {
          // 이메일 전송 한도 초과 에러
          errorMessage = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
          console.warn('[회원가입] 이메일 전송 한도 초과:', signUpError.message);
        } else if (process.env.NODE_ENV === 'development') {
          // 개발 환경에서는 상세 오류 표시 (rate limit 제외)
          if (!signUpError.message.includes('rate limit')) {
            errorMessage = `회원가입 실패: ${signUpError.message}`;
          } else {
            errorMessage = '일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
          }
        }
        
        throw new Error(errorMessage);
      }

      // 회원가입 성공 - 바로 메인 페이지로 이동
      setSuccess(true);
      
      // 자동 로그인 후 메인 페이지로 이동
      setTimeout(() => {
        router.push('/');
      }, 1500);
      
    } catch (err) {
      console.error('회원가입 오류:', err);
      
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('회원가입에 실패했습니다. 잠시 후 다시 시도해주세요.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-secondary/5 p-4">
      <div className="w-full max-w-md">
        {/* 로고 및 서비스 소개 */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary mb-4 shadow-lg transition-transform hover:scale-105">
              <Sparkles className="w-8 h-8 text-primary-foreground" />
            </div>
          </Link>
          <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            AI Todo Manager
          </h1>
          <p className="text-muted-foreground">
            지금 가입하고 AI로 생산성을 높여보세요
          </p>
        </div>

        {/* 회원가입 카드 */}
        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle>회원가입</CardTitle>
            <CardDescription>
              무료로 시작하고 AI의 도움을 받아보세요
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              {/* 성공 메시지 */}
              {success && (
                <Alert className="bg-accent/10 border-accent/20">
                  <CheckCircle2 className="h-4 w-4 text-accent" />
                  <AlertDescription className="text-accent-foreground">
                    회원가입 성공! 메인 페이지로 이동합니다...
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

              {/* 이름 입력 */}
              <div className="space-y-2">
                <Label htmlFor="name">
                  이름
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="이름을 입력하세요 (선택사항)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isLoading || success}
                  autoComplete="name"
                />
                <p className="text-xs text-muted-foreground">
                  입력하지 않으면 이메일 주소로 표시됩니다
                </p>
              </div>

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
                />
              </div>

              {/* 비밀번호 입력 */}
              <div className="space-y-2">
                <Label htmlFor="password">
                  비밀번호 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="최소 8자 이상"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading || success}
                  required
                  autoComplete="new-password"
                />
                {/* 비밀번호 강도 표시 */}
                {password && (
                  <div className="flex items-center gap-2 text-xs">
                    <div className="flex-1 flex gap-1">
                      {[1, 2, 3].map((level) => (
                        <div
                          key={level}
                          className={`h-1 flex-1 rounded-full transition-colors ${
                            level <= passwordStrength.level
                              ? level === 1
                                ? 'bg-destructive'
                                : level === 2
                                ? 'bg-amber-500'
                                : 'bg-accent'
                              : 'bg-muted'
                          }`}
                        />
                      ))}
                    </div>
                    <span className={passwordStrength.color}>
                      {passwordStrength.text}
                    </span>
                  </div>
                )}
                <p className="text-xs text-muted-foreground">
                  영문 대소문자, 숫자, 특수문자를 조합하면 더 안전합니다
                </p>
              </div>

              {/* 비밀번호 확인 */}
              <div className="space-y-2">
                <Label htmlFor="passwordConfirm">
                  비밀번호 확인 <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="passwordConfirm"
                  type="password"
                  placeholder="비밀번호를 다시 입력하세요"
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  disabled={isLoading || success}
                  required
                  autoComplete="new-password"
                />
                {/* 비밀번호 일치 여부 */}
                {passwordConfirm && (
                  <p
                    className={`text-xs ${
                      password === passwordConfirm
                        ? 'text-accent'
                        : 'text-destructive'
                    }`}
                  >
                    {password === passwordConfirm
                      ? '✓ 비밀번호가 일치합니다'
                      : '✗ 비밀번호가 일치하지 않습니다'}
                  </p>
                )}
              </div>

              {/* 약관 동의 */}
              <div className="flex items-start space-x-2 pt-2">
                <Checkbox
                  id="terms"
                  checked={agreeToTerms}
                  onCheckedChange={(checked) => setAgreeToTerms(checked as boolean)}
                  disabled={isLoading || success}
                />
                <label
                  htmlFor="terms"
                  className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  <Link
                    href="/terms"
                    className="text-primary hover:underline"
                    target="_blank"
                  >
                    서비스 이용약관
                  </Link>
                  {' '}및{' '}
                  <Link
                    href="/privacy"
                    className="text-primary hover:underline"
                    target="_blank"
                  >
                    개인정보처리방침
                  </Link>
                  에 동의합니다 <span className="text-destructive">*</span>
                </label>
              </div>
            </CardContent>

            <CardFooter className="flex flex-col gap-4">
              {/* 회원가입 버튼 */}
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading || success}
                size="lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    가입 중...
                  </>
                ) : success ? (
                  <>
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                    가입 완료
                  </>
                ) : (
                  '회원가입'
                )}
              </Button>

              {/* 로그인 링크 */}
              <div className="text-center text-sm text-muted-foreground">
                이미 계정이 있으신가요?{' '}
                <Link
                  href="/login"
                  className="text-primary font-medium hover:underline"
                >
                  로그인
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>

      </div>
    </div>
  );
}
