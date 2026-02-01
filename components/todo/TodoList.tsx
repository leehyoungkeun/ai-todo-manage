'use client';

import { TodoCard } from '@/components/todo/TodoCard';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { type Todo } from '@/types/todo';
import { AlertCircle, CheckCircle2, Inbox } from 'lucide-react';

/**
 * 할 일 목록을 표시하는 컴포넌트
 */
interface TodoListProps {
  /** 표시할 할 일 목록 */
  todos: Todo[];
  /** 로딩 상태 */
  isLoading?: boolean;
  /** 오류 상태 */
  error?: Error | null;
  /** 완료 상태 변경 핸들러 */
  onToggleComplete?: (id: string, completed: boolean) => void;
  /** 수정 핸들러 */
  onEdit?: (todo: Todo) => void;
  /** 삭제 핸들러 */
  onDelete?: (id: string) => void;
  /** 재시도 핸들러 */
  onRetry?: () => void;
  /** 할 일 추가 핸들러 (빈 상태에서 사용) */
  onAdd?: () => void;
}

export const TodoList = ({
  todos,
  isLoading = false,
  error = null,
  onToggleComplete,
  onEdit,
  onDelete,
  onRetry,
  onAdd,
}: TodoListProps) => {
  // 로딩 상태 UI
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-center p-4 text-muted-foreground">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary mb-2" />
            <p>할 일 목록을 불러오는 중...</p>
          </div>
        </div>
        {/* 로딩 스켈레톤 */}
        {[1, 2, 3].map((i) => (
          <div key={i} className="border rounded-lg p-4 space-y-3">
            <div className="flex items-start gap-3">
              <Skeleton className="w-5 h-5 rounded" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-16" />
            </div>
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  // 오류 상태 UI
  if (error) {
    return (
      <Alert variant="destructive" className="my-4">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription className="flex flex-col gap-3">
          <div>
            <p className="font-medium mb-1">할 일 목록을 불러오는데 실패했습니다.</p>
            <p className="text-sm opacity-90">
              {process.env.NODE_ENV === 'development' 
                ? error.message 
                : '잠시 후 다시 시도해주세요.'}
            </p>
          </div>
          {onRetry && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={onRetry}
              className="w-fit"
            >
              다시 시도
            </Button>
          )}
        </AlertDescription>
      </Alert>
    );
  }

  // 빈 상태 UI
  if (todos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <div className="rounded-full bg-muted p-6 mb-4">
          <Inbox className="w-12 h-12 text-muted-foreground" />
        </div>
        <h3 className="text-lg font-semibold mb-2">등록된 할 일이 없습니다</h3>
        <p className="text-muted-foreground mb-6 max-w-sm">
          새로운 할 일을 추가하여 생산성을 높여보세요.
          AI를 활용하면 더 쉽게 할 일을 관리할 수 있습니다!
        </p>
        {onAdd && (
          <Button onClick={onAdd} size="lg">
            첫 할 일 추가하기
          </Button>
        )}
      </div>
    );
  }

  // 완료된 할 일과 미완료 할 일 분류
  const pendingTodos = todos.filter((todo) => !todo.completed);
  const completedTodos = todos.filter((todo) => todo.completed);

  return (
    <div className="space-y-6">
      {/* 통계 정보 */}
      <div className="flex items-center justify-between px-1">
        <div className="text-sm text-muted-foreground">
          전체 <span className="font-semibold text-foreground">{todos.length}</span>개 
          {' · '}
          완료 <span className="font-semibold text-accent">{completedTodos.length}</span>개
          {' · '}
          진행중 <span className="font-semibold text-primary">{pendingTodos.length}</span>개
        </div>
        
        {/* 완료율 표시 */}
        {todos.length > 0 && (
          <div className="flex items-center gap-2 text-sm">
            <CheckCircle2 className="w-4 h-4 text-accent" />
            <span className="font-medium">
              {Math.round((completedTodos.length / todos.length) * 100)}% 완료
            </span>
          </div>
        )}
      </div>

      {/* 진행중인 할 일 */}
      {pendingTodos.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide px-1">
            진행중 ({pendingTodos.length})
          </h3>
          <div className="space-y-3">
            {pendingTodos.map((todo) => (
              <TodoCard
                key={todo.id}
                todo={todo}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}

      {/* 완료된 할 일 */}
      {completedTodos.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide px-1">
            완료됨 ({completedTodos.length})
          </h3>
          <div className="space-y-3">
            {completedTodos.map((todo) => (
              <TodoCard
                key={todo.id}
                todo={todo}
                onToggleComplete={onToggleComplete}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
