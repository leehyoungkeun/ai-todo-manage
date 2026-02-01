import { createClient } from '@/lib/supabase/client';

/**
 * 로그아웃 유틸리티 함수
 * 여러 컴포넌트에서 재사용 가능
 */
export const logout = async () => {
  try {
    const supabase = createClient();
    
    // Supabase 로그아웃
    const { error } = await supabase.auth.signOut();
    
    if (error) {
      throw error;
    }
    
    return { success: true };
  } catch (error) {
    console.error('로그아웃 오류:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : '로그아웃에 실패했습니다.' 
    };
  }
};

/**
 * 현재 로그인한 사용자 정보 가져오기
 */
export const getCurrentUser = async () => {
  try {
    const supabase = createClient();
    
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) {
      throw error;
    }
    
    return { user, error: null };
  } catch (error) {
    console.error('사용자 정보 조회 오류:', error);
    return { 
      user: null, 
      error: error instanceof Error ? error.message : '사용자 정보를 가져올 수 없습니다.' 
    };
  }
};

/**
 * 로그인 상태 확인
 */
export const isAuthenticated = async () => {
  const { user } = await getCurrentUser();
  return !!user;
};
