'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { DEFAULT_CATEGORIES, type Priority, type Todo, type TodoInput } from '@/types/todo';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';
import { CalendarIcon, Loader2, Plus, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';

/**
 * 할 일 추가/편집 폼 컴포넌트
 */
interface TodoFormProps {
  /** 다이얼로그 열림 상태 */
  open: boolean;
  /** 다이얼로그 닫기 핸들러 */
  onClose: () => void;
  /** 폼 제출 핸들러 */
  onSubmit: (data: TodoInput) => Promise<void>;
  /** 편집할 할 일 (수정 모드일 때) */
  editTodo?: Todo | null;
  /** AI 생성 핸들러 */
  onAiGenerate?: (prompt: string) => Promise<Partial<TodoInput>>;
}

export const TodoForm = ({
  open,
  onClose,
  onSubmit,
  editTodo = null,
  onAiGenerate,
}: TodoFormProps) => {
  // 폼 상태
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState<Date | undefined>(undefined);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [customCategory, setCustomCategory] = useState('');

  // UI 상태
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [error, setError] = useState<string | null>(null);

  // 편집 모드 체크
  const isEditMode = !!editTodo;

  // 편집할 할 일 데이터로 폼 초기화
  useEffect(() => {
    if (editTodo) {
      setTitle(editTodo.title);
      setDescription(editTodo.description || '');
      setPriority(editTodo.priority);
      setDueDate(editTodo.due_date ? new Date(editTodo.due_date) : undefined);
      setSelectedCategories(editTodo.category);
    } else {
      // 새 할 일 추가 모드일 때 초기화
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate(undefined);
      setSelectedCategories([]);
    }
    setError(null);
  }, [editTodo, open]);

  // 카테고리 추가
  const handleAddCategory = () => {
    if (customCategory && !selectedCategories.includes(customCategory)) {
      setSelectedCategories([...selectedCategories, customCategory]);
      setCustomCategory('');
    }
  };

  // 카테고리 제거
  const handleRemoveCategory = (category: string) => {
    setSelectedCategories(selectedCategories.filter((c) => c !== category));
  };

  // AI 생성
  const handleAiGenerate = async () => {
    if (!aiPrompt.trim() || !onAiGenerate || isAiGenerating) return;

    setIsAiGenerating(true);
    setError(null);

    try {
      const generated = await onAiGenerate(aiPrompt);

      // 생성된 데이터로 폼 채우기
      if (generated.title) setTitle(generated.title);
      if (generated.description) setDescription(generated.description);
      if (generated.priority) setPriority(generated.priority);
      if (generated.due_date) setDueDate(new Date(generated.due_date));
      if (generated.category) setSelectedCategories(generated.category);

      setAiPrompt('');
    } catch (err) {
      console.error('AI 생성 오류:', err);
      setError('AI 생성에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsAiGenerating(false);
    }
  };

  // 폼 제출
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // 유효성 검사
    if (!title.trim()) {
      setError('제목을 입력해주세요.');
      return;
    }

    if (selectedCategories.length === 0) {
      setError('최소 하나의 카테고리를 선택해주세요.');
      return;
    }

    setIsSubmitting(true);

    try {
      const todoData: TodoInput = {
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        due_date: dueDate ? dueDate.toISOString() : undefined,
        category: selectedCategories,
      };

      await onSubmit(todoData);
      onClose();
    } catch (err) {
      console.error('할 일 저장 오류:', err);
      setError(
        isEditMode
          ? '할 일 수정에 실패했습니다. 다시 시도해주세요.'
          : '할 일 추가에 실패했습니다. 다시 시도해주세요.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? '할 일 수정' : '새 할 일 추가'}
          </DialogTitle>
          <DialogDescription>
            {isEditMode
              ? '할 일 정보를 수정하고 저장하세요.'
              : '새로운 할 일을 추가하거나 AI로 자동 생성할 수 있습니다.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* AI 생성 (추가 모드에서만) */}
          {!isEditMode && onAiGenerate && (
            <div className="p-4 bg-secondary/10 rounded-lg border border-secondary/20">
              <Label className="text-sm font-medium mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-secondary" />
                AI로 할 일 생성
              </Label>
              <div className="flex gap-2 mt-2">
                <Input
                  placeholder="예: 내일 오전 10시에 팀 회의 준비"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAiGenerate();
                    }
                  }}
                  disabled={isAiGenerating}
                />
                <Button
                  type="button"
                  onClick={handleAiGenerate}
                  disabled={!aiPrompt.trim() || isAiGenerating}
                  className="bg-secondary hover:bg-secondary/90"
                >
                  {isAiGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      생성중...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      생성
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* 오류 메시지 */}
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm text-destructive">
              {error}
            </div>
          )}

          {/* 제목 */}
          <div className="space-y-2">
            <Label htmlFor="title">
              제목 <span className="text-destructive">*</span>
            </Label>
            <Input
              id="title"
              placeholder="할 일 제목을 입력하세요"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          {/* 설명 */}
          <div className="space-y-2">
            <Label htmlFor="description">설명</Label>
            <Textarea
              id="description"
              placeholder="할 일에 대한 자세한 설명을 입력하세요 (선택사항)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              disabled={isSubmitting}
            />
          </div>

          {/* 우선순위와 마감일 */}
          <div className="grid grid-cols-2 gap-4">
            {/* 우선순위 */}
            <div className="space-y-2">
              <Label htmlFor="priority">
                우선순위 <span className="text-destructive">*</span>
              </Label>
              <Select value={priority} onValueChange={(value) => setPriority(value as Priority)}>
                <SelectTrigger id="priority" disabled={isSubmitting}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">높음</SelectItem>
                  <SelectItem value="medium">보통</SelectItem>
                  <SelectItem value="low">낮음</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 마감일 */}
            <div className="space-y-2">
              <Label>마감일</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                    disabled={isSubmitting}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dueDate ? format(dueDate, 'PPP', { locale: ko }) : '선택 안함'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={dueDate}
                    onSelect={setDueDate}
                    locale={ko}
                    disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* 카테고리 */}
          <div className="space-y-2">
            <Label>
              카테고리 <span className="text-destructive">*</span>
            </Label>
            
            {/* 기본 카테고리 선택 */}
            <div className="flex flex-wrap gap-2 mb-2">
              {DEFAULT_CATEGORIES.map((cat) => (
                <Badge
                  key={cat}
                  variant={selectedCategories.includes(cat) ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => {
                    if (selectedCategories.includes(cat)) {
                      handleRemoveCategory(cat);
                    } else {
                      setSelectedCategories([...selectedCategories, cat]);
                    }
                  }}
                >
                  {cat}
                </Badge>
              ))}
            </div>

            {/* 선택된 카테고리 */}
            {selectedCategories.length > 0 && (
              <div className="flex flex-wrap gap-2 p-2 bg-muted rounded-lg">
                {selectedCategories.map((cat) => (
                  <Badge key={cat} className="gap-1">
                    {cat}
                    <X
                      className="w-3 h-3 cursor-pointer hover:text-destructive"
                      onClick={() => handleRemoveCategory(cat)}
                    />
                  </Badge>
                ))}
              </div>
            )}

            {/* 커스텀 카테고리 추가 */}
            <div className="flex gap-2">
              <Input
                placeholder="직접 입력..."
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCategory();
                  }
                }}
                disabled={isSubmitting}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleAddCategory}
                disabled={!customCategory.trim() || isSubmitting}
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* 액션 버튼 */}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              취소
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  {isEditMode ? '수정 중...' : '추가 중...'}
                </>
              ) : (
                <>{isEditMode ? '수정' : '추가'}</>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
