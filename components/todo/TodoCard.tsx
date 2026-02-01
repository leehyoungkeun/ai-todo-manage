'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { PRIORITY_CONFIG, type Todo } from '@/types/todo';
import { Calendar, Clock, Edit2, Trash2 } from 'lucide-react';
import { useState } from 'react';

/**
 * 개별 할 일을 표시하는 카드 컴포넌트
 */
interface TodoCardProps {
  /** 표시할 할 일 데이터 */
  todo: Todo;
  /** 완료 상태 변경 핸들러 */
  onToggleComplete?: (id: string, completed: boolean) => void;
  /** 수정 버튼 클릭 핸들러 */
  onEdit?: (todo: Todo) => void;
  /** 삭제 버튼 클릭 핸들러 */
  onDelete?: (id: string) => void;
  /** 로딩 상태 */
  isLoading?: boolean;
}

export const TodoCard = ({
  todo,
  onToggleComplete,
  onEdit,
  onDelete,
  isLoading = false,
}: TodoCardProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  // 우선순위 설정 가져오기
  const priorityConfig = PRIORITY_CONFIG[todo.priority];

  // 마감일 포맷팅
  const formatDueDate = (dateString: string | null) => {
    if (!dateString) return null;
    
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { text: `${Math.abs(diffDays)}일 지연`, isOverdue: true };
    } else if (diffDays === 0) {
      return { text: '오늘 마감', isOverdue: false };
    } else if (diffDays === 1) {
      return { text: '내일 마감', isOverdue: false };
    } else {
      return { text: `${diffDays}일 남음`, isOverdue: false };
    }
  };

  const dueDateInfo = todo.due_date ? formatDueDate(todo.due_date) : null;

  // 완료 상태 토글 핸들러
  const handleToggleComplete = async () => {
    if (!onToggleComplete || isUpdating) return;
    
    setIsUpdating(true);
    try {
      await onToggleComplete(todo.id, !todo.completed);
    } catch (error) {
      console.error('완료 상태 변경 실패:', error);
    } finally {
      setIsUpdating(false);
    }
  };

  // 삭제 핸들러
  const handleDelete = async () => {
    if (!onDelete || isDeleting) return;
    
    setIsDeleting(true);
    try {
      await onDelete(todo.id);
    } catch (error) {
      console.error('할 일 삭제 실패:', error);
      setIsDeleting(false);
    }
  };

  return (
    <Card 
      className={`
        transition-all duration-200 hover:shadow-md
        ${todo.completed ? 'opacity-60' : ''}
        ${isDeleting ? 'opacity-50 pointer-events-none' : ''}
        ${priorityConfig.borderColor} border-l-4
      `}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          {/* 완료 체크박스 */}
          <Checkbox
            checked={todo.completed}
            onCheckedChange={handleToggleComplete}
            disabled={isLoading || isUpdating}
            className="mt-1"
            aria-label={`${todo.title} 완료 처리`}
          />
          
          <div className="flex-1 min-w-0">
            {/* 제목 */}
            <CardTitle 
              className={`text-lg ${todo.completed ? 'line-through text-muted-foreground' : ''}`}
            >
              {todo.title}
            </CardTitle>
            
            {/* 설명 */}
            {todo.description && (
              <CardDescription className="mt-1.5 line-clamp-2">
                {todo.description}
              </CardDescription>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pb-3">
        {/* 카테고리 및 우선순위 */}
        <div className="flex flex-wrap gap-2 mb-3">
          {/* 우선순위 배지 */}
          <Badge 
            variant="outline" 
            className={`${priorityConfig.bgColor} ${priorityConfig.textColor} ${priorityConfig.borderColor}`}
          >
            {priorityConfig.label}
          </Badge>
          
          {/* 카테고리 배지 */}
          {todo.category.map((cat) => (
            <Badge key={cat} variant="secondary">
              {cat}
            </Badge>
          ))}
        </div>

        {/* 날짜 정보 */}
        <div className="flex flex-col gap-1.5 text-sm text-muted-foreground">
          {/* 생성일 */}
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>
              생성일: {new Date(todo.created_date).toLocaleDateString('ko-KR')}
            </span>
          </div>
          
          {/* 마감일 */}
          {todo.due_date && dueDateInfo && (
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span className={dueDateInfo.isOverdue ? 'text-red-600 dark:text-red-400 font-medium' : ''}>
                마감일: {new Date(todo.due_date).toLocaleDateString('ko-KR')} ({dueDateInfo.text})
              </span>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="pt-3 border-t">
        {/* 액션 버튼 */}
        <div className="flex gap-2 w-full">
          {/* 수정 버튼 */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit?.(todo)}
            disabled={isLoading || isDeleting}
            className="flex-1"
          >
            <Edit2 className="w-4 h-4 mr-1.5" />
            수정
          </Button>
          
          {/* 삭제 버튼 */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleDelete}
            disabled={isLoading || isDeleting}
            className="flex-1 text-destructive hover:bg-destructive hover:text-destructive-foreground"
          >
            <Trash2 className="w-4 h-4 mr-1.5" />
            {isDeleting ? '삭제 중...' : '삭제'}
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};
