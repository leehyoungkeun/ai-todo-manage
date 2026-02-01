'use client';

import { Header, Toolbar } from '@/components/layout';
import { TodoForm, TodoList } from '@/components/todo';
import { Button } from '@/components/ui/button';
import { createClient } from '@/lib/supabase/client';
import { type Priority, type Todo, type TodoInput, type TodoSortBy } from '@/types/todo';
import { Plus, Sparkles } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';

/**
 * 메인 페이지 컴포넌트
 * 할 일 관리의 모든 기능을 제공하는 대시보드
 */
export default function HomePage() {
  const router = useRouter();

  // 사용자 상태
  const [user, setUser] = useState<{
    id: string;
    email: string;
    name: string;
    avatar?: string;
  } | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  // 할 일 목록 상태
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoadingTodos, setIsLoadingTodos] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

  // 검색 및 필터 상태
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'pending' | 'overdue'>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority[]>([]);
  const [sortBy, setSortBy] = useState<TodoSortBy>('created_date');

  // 중복 로딩 방지를 위한 ref
  const isLoadingRef = useRef(false);
  const retryCountRef = useRef(0);

  /**
   * 사용자 정보 가져오기 및 실시간 인증 상태 변경 감지
   */
  useEffect(() => {
    const supabase = createClient();
    let isMounted = true;
    const MAX_RETRIES = 3;

    const fetchUser = async (skipIfLoading = false) => {
      // 이미 로딩 중이면 스킵 (중복 호출 방지)
      if (skipIfLoading && isLoadingRef.current) {
        console.log('[인증 체크] 이미 로딩 중 - 스킵');
        return;
      }

      isLoadingRef.current = true;

      try {
        console.log(`[인증 체크 ${retryCountRef.current + 1}/${MAX_RETRIES}] 사용자 정보 가져오기 시도...`);
        
        // 현재 로그인한 사용자 정보 가져오기
        const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
        
        if (!isMounted) {
          console.log('[인증 체크] 컴포넌트 언마운트됨');
          isLoadingRef.current = false;
          return;
        }
        
        if (authError) {
          console.error('[인증 체크] 에러 발생:', authError);
        }
        
        if (!authUser) {
          console.log('[인증 체크] 사용자 없음');
          
          // 재시도 로직
          if (retryCountRef.current < MAX_RETRIES) {
            retryCountRef.current++;
            console.log(`[인증 체크] ${retryCountRef.current}/${MAX_RETRIES} 재시도 대기 중...`);
            isLoadingRef.current = false;
            setTimeout(() => {
              if (isMounted) {
                fetchUser();
              }
            }, 1000);
            return;
          }
          
          // 최대 재시도 후에도 실패하면 로그인 페이지로
          console.log('[인증 체크] 최대 재시도 횟수 초과 - 로그인 페이지로 이동');
          setIsLoadingUser(false);
          setUser(null);
          isLoadingRef.current = false;
          setTimeout(() => {
            if (isMounted) {
              window.location.href = '/login';
            }
          }, 500);
          return;
        }
        
        console.log('[인증 체크] 사용자 인증 성공:', authUser.email);
        retryCountRef.current = 0; // 성공 시 재시도 카운터 리셋

        // 사용자 프로필 정보 가져오기 (public.users 테이블에서)
        const { data: profile, error: profileError } = await supabase
          .from('users')
          .select('name, avatar_url')
          .eq('id', authUser.id)
          .single();

        if (profileError && profileError.code !== 'PGRST116') {
          // PGRST116: No rows found - 프로필이 아직 생성되지 않은 경우
          console.error('프로필 조회 오류:', profileError);
        }

        // 사용자 정보 설정
        const userData = {
          id: authUser.id,
          email: authUser.email || '',
          name: profile?.name || authUser.user_metadata?.name || authUser.email?.split('@')[0] || '사용자',
          avatar: profile?.avatar_url || authUser.user_metadata?.avatar_url,
        };
        
        console.log('사용자 정보 로드 완료:', userData.email);
        setUser(userData);
        
        // 로딩 완료
        setIsLoadingUser(false);
        isLoadingRef.current = false;
      } catch (error) {
        console.error('사용자 정보 조회 오류:', error);
        setUser(null);
        setIsLoadingUser(false);
        isLoadingRef.current = false;
      }
    };

    // 초기 사용자 정보 로드
    fetchUser();

    // 실시간 인증 상태 변경 감지
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('[인증 이벤트]', event, session?.user?.email);

        if (event === 'SIGNED_IN') {
          // 로그인 이벤트 - 이미 로딩 중이 아닐 때만 사용자 정보 로드
          console.log('[인증 이벤트] SIGNED_IN - 사용자 정보 로드');
          await fetchUser(true); // skipIfLoading = true
        } else if (event === 'SIGNED_OUT') {
          // 로그아웃 이벤트 - 사용자 정보 초기화
          console.log('[인증 이벤트] SIGNED_OUT - 로그인 페이지로 이동');
          setUser(null);
          isLoadingRef.current = false;
          window.location.href = '/login';
        } else if (event === 'TOKEN_REFRESHED') {
          // 토큰 갱신 이벤트 - 사용자 정보 새로 로드
          console.log('[인증 이벤트] TOKEN_REFRESHED - 사용자 정보 로드');
          await fetchUser(true); // skipIfLoading = true
        } else if (event === 'USER_UPDATED') {
          // 사용자 정보 업데이트 이벤트
          console.log('[인증 이벤트] USER_UPDATED - 사용자 정보 로드');
          await fetchUser(true); // skipIfLoading = true
        }
      }
    );

    // 클린업: 컴포넌트 언마운트 시 구독 해제
    return () => {
      isMounted = false;
      isLoadingRef.current = false;
      subscription.unsubscribe();
    };
  }, [router]);

  /**
   * 할 일 목록 가져오기
   */
  const fetchTodos = async () => {
    if (!user) return;

    try {
      setIsLoadingTodos(true);
      const supabase = createClient();

      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .eq('user_id', user.id)
        .order('created_date', { ascending: false });

      if (error) {
        console.error('[할 일 조회] 오류:', error);
        alert('할 일 목록을 불러오는데 실패했습니다.');
        return;
      }

      console.log('[할 일 조회] 성공:', data?.length || 0, '개');
      setTodos(data || []);
    } catch (error) {
      console.error('[할 일 조회] 예외 발생:', error);
      alert('할 일 목록을 불러오는 중 오류가 발생했습니다.');
    } finally {
      setIsLoadingTodos(false);
    }
  };

  /**
   * 사용자 정보 로드 후 할 일 목록 가져오기
   */
  useEffect(() => {
    if (user) {
      console.log('[할 일 목록] 사용자 확인됨, 할 일 목록 로드');
      fetchTodos();
    }
  }, [user]);

  /**
   * 로그아웃 핸들러
   */
  const handleLogout = async () => {
    try {
      const supabase = createClient();
      
      // Supabase 로그아웃
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error('로그아웃 오류:', error);
        alert('로그아웃에 실패했습니다. 다시 시도해주세요.');
        return;
      }
      
      // 로그아웃 성공 시 로그인 페이지로 이동
      router.push('/login');
      router.refresh(); // 페이지 새로고침으로 세션 제거 반영
    } catch (error) {
      console.error('로그아웃 오류:', error);
      alert('로그아웃 처리 중 오류가 발생했습니다.');
    }
  };

  /**
   * 할 일 추가/수정 핸들러
   */
  const handleSubmit = async (data: TodoInput) => {
    if (!user) {
      alert('로그인이 필요합니다.');
      return;
    }

    try {
      const supabase = createClient();

      if (editingTodo) {
        // 수정
        console.log('[할 일 수정] 시작:', editingTodo.id);
        
        const { error } = await supabase
          .from('todos')
          .update({
            title: data.title,
            description: data.description || null,
            priority: data.priority,
            category: data.category,
            due_date: data.due_date || null,
          })
          .eq('id', editingTodo.id)
          .eq('user_id', user.id); // 본인 소유 항목만 수정 가능

        if (error) {
          console.error('[할 일 수정] 오류:', error);
          alert('할 일 수정에 실패했습니다.');
          return;
        }

        console.log('[할 일 수정] 성공');
        alert('할 일이 수정되었습니다.');
      } else {
        // 추가
        console.log('[할 일 생성] 시작');
        
        const { error } = await supabase
          .from('todos')
          .insert({
            user_id: user.id,
            title: data.title,
            description: data.description || null,
            priority: data.priority,
            category: data.category,
            due_date: data.due_date || null,
            completed: false,
          });

        if (error) {
          console.error('[할 일 생성] 오류:', error);
          alert('할 일 생성에 실패했습니다.');
          return;
        }

        console.log('[할 일 생성] 성공');
      }

      // 목록 새로고침
      await fetchTodos();
      setEditingTodo(null);
    } catch (error) {
      console.error('[할 일 저장] 예외 발생:', error);
      alert('할 일 저장 중 오류가 발생했습니다.');
    }
  };

  /**
   * 완료 상태 토글 핸들러
   */
  const handleToggleComplete = async (id: string, completed: boolean) => {
    if (!user) {
      alert('로그인이 필요합니다.');
      return;
    }

    try {
      console.log('[할 일 완료 토글] 시작:', id, '→', completed);
      const supabase = createClient();

      const { error } = await supabase
        .from('todos')
        .update({ completed })
        .eq('id', id)
        .eq('user_id', user.id); // 본인 소유 항목만 수정 가능

      if (error) {
        console.error('[할 일 완료 토글] 오류:', error);
        alert('상태 변경에 실패했습니다.');
        return;
      }

      console.log('[할 일 완료 토글] 성공');
      
      // 낙관적 UI 업데이트 (즉시 반영)
      setTodos(todos.map((t) => (t.id === id ? { ...t, completed } : t)));
    } catch (error) {
      console.error('[할 일 완료 토글] 예외 발생:', error);
      alert('상태 변경 중 오류가 발생했습니다.');
    }
  };

  /**
   * 수정 핸들러
   */
  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setIsFormOpen(true);
  };

  /**
   * 삭제 핸들러
   */
  const handleDelete = async (id: string) => {
    if (!user) {
      alert('로그인이 필요합니다.');
      return;
    }

    // 삭제 확인
    const confirmed = window.confirm('정말로 이 할 일을 삭제하시겠습니까?');
    if (!confirmed) {
      return;
    }

    try {
      console.log('[할 일 삭제] 시작:', id);
      const supabase = createClient();

      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id); // 본인 소유 항목만 삭제 가능

      if (error) {
        console.error('[할 일 삭제] 오류:', error);
        alert('할 일 삭제에 실패했습니다.');
        return;
      }

      console.log('[할 일 삭제] 성공');
      
      // 목록에서 제거 (낙관적 UI 업데이트)
      setTodos(todos.filter((t) => t.id !== id));
    } catch (error) {
      console.error('[할 일 삭제] 예외 발생:', error);
      alert('할 일 삭제 중 오류가 발생했습니다.');
    }
  };

  /**
   * AI 생성 핸들러
   */
  const handleAiGenerate = async (prompt: string): Promise<Partial<TodoInput>> => {
    console.log('[AI 생성] 요청:', prompt);

    try {
      const response = await fetch('/api/ai/generate-todo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt }),
      });

      const result = await response.json();

      if (!response.ok) {
        console.error('[AI 생성] 실패:', result.error);
        throw new Error(result.error || 'AI 생성에 실패했습니다.');
      }

      console.log('[AI 생성] 성공:', result.data);

      // API 응답을 TodoInput 형식으로 변환
      return {
        title: result.data.title,
        description: result.data.description || undefined,
        priority: result.data.priority,
        category: result.data.category,
        due_date: result.data.due_date || undefined,
      };
    } catch (error) {
      console.error('[AI 생성] 오류:', error);
      
      if (error instanceof Error) {
        throw new Error(error.message);
      }
      
      throw new Error('AI 생성 중 오류가 발생했습니다. 다시 시도해주세요.');
    }
  };

  /**
   * 필터링 및 정렬된 할 일 목록
   */
  const filteredAndSortedTodos = useMemo(() => {
    let filtered = [...todos];

    // 검색 필터
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (todo) =>
          todo.title.toLowerCase().includes(query) ||
          (todo.description && todo.description.toLowerCase().includes(query))
      );
    }

    // 상태 필터
    if (statusFilter !== 'all') {
      const now = new Date();
      filtered = filtered.filter((todo) => {
        if (statusFilter === 'completed') return todo.completed;
        if (statusFilter === 'pending') return !todo.completed;
        if (statusFilter === 'overdue') {
          return !todo.completed && todo.due_date && new Date(todo.due_date) < now;
        }
        return true;
      });
    }

    // 우선순위 필터
    if (priorityFilter.length > 0) {
      filtered = filtered.filter((todo) => priorityFilter.includes(todo.priority));
    }

    // 정렬
    filtered.sort((a, b) => {
      if (sortBy === 'priority') {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      if (sortBy === 'due_date') {
        if (!a.due_date) return 1;
        if (!b.due_date) return -1;
        return new Date(a.due_date).getTime() - new Date(b.due_date).getTime();
      }
      if (sortBy === 'created_date') {
        return new Date(b.created_date).getTime() - new Date(a.created_date).getTime();
      }
      return 0;
    });

    return filtered;
  }, [todos, searchQuery, statusFilter, priorityFilter, sortBy]);

  // 사용자 정보 로딩 중 또는 사용자 정보가 없을 때
  if (isLoadingUser || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-secondary mb-4">
            <div className="w-8 h-8 border-4 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
          </div>
          <div className="space-y-2">
            <p className="text-lg font-medium">
              {isLoadingUser ? '사용자 정보를 불러오는 중...' : '인증 확인 중...'}
            </p>
            <p className="text-sm text-muted-foreground">
              잠시만 기다려주세요
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* 헤더 */}
      <Header
        userName={user.name}
        userEmail={user.email}
        userAvatar={user.avatar}
        onLogout={handleLogout}
      />

      {/* 메인 컨텐츠 */}
      <main className="flex-1 container mx-auto px-4 py-6 space-y-6">
        {/* 페이지 타이틀 및 액션 버튼 */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">할 일 관리</h1>
            <p className="text-muted-foreground mt-1">
              AI와 함께 효율적으로 할 일을 관리하세요
            </p>
          </div>
          <div className="flex gap-2">
            {/* AI 생성 버튼 */}
            <Button
              variant="outline"
              onClick={() => {
                setEditingTodo(null);
                setIsFormOpen(true);
              }}
              className="bg-secondary/10 hover:bg-secondary/20 border-secondary/20"
            >
              <Sparkles className="w-4 h-4 mr-2 text-secondary" />
              AI로 생성
            </Button>
            {/* 할 일 추가 버튼 */}
            <Button
              onClick={() => {
                setEditingTodo(null);
                setIsFormOpen(true);
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              할 일 추가
            </Button>
          </div>
        </div>

        {/* 툴바 (검색, 필터, 정렬) */}
        <Toolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />

        {/* 할 일 목록 */}
        <div className="grid grid-cols-1 gap-6">
          {isLoadingTodos ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="w-12 h-12 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
              <p className="text-muted-foreground">할 일 목록을 불러오는 중...</p>
            </div>
          ) : (
            <TodoList
              todos={filteredAndSortedTodos}
              onToggleComplete={handleToggleComplete}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onAdd={() => setIsFormOpen(true)}
            />
          )}
        </div>

        {/* 플로팅 액션 버튼 (모바일) */}
        <Button
          onClick={() => {
            setEditingTodo(null);
            setIsFormOpen(true);
          }}
          size="lg"
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg md:hidden"
        >
          <Plus className="w-6 h-6" />
        </Button>
      </main>

      {/* 할 일 추가/수정 폼 */}
      <TodoForm
        open={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingTodo(null);
        }}
        onSubmit={handleSubmit}
        editTodo={editingTodo}
        onAiGenerate={handleAiGenerate}
      />
    </div>
  );
}
