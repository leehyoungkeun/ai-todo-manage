# Todo 컴포넌트

PRD 문서를 기반으로 작성된 할 일 관리 컴포넌트 모음입니다.

## 📁 파일 구조

```
components/todo/
├── TodoCard.tsx      # 개별 할 일 카드
├── TodoList.tsx      # 할 일 목록
├── TodoForm.tsx      # 할 일 추가/편집 폼
├── index.ts          # 모듈 내보내기
└── README.md         # 사용 가이드
```

## 🎨 컴포넌트 설명

### 1. TodoCard
개별 할 일을 카드 형태로 표시하는 컴포넌트입니다.

**주요 기능:**
- 할 일 제목, 설명, 우선순위, 카테고리 표시
- 완료 체크박스
- 생성일, 마감일 표시 (마감일 지연 시 경고)
- 수정/삭제 버튼
- 우선순위별 색상 구분

### 2. TodoList
할 일 목록을 관리하고 표시하는 컴포넌트입니다.

**주요 기능:**
- 진행중/완료된 할 일 자동 분류
- 로딩 상태 UI (스켈레톤)
- 빈 상태 UI
- 오류 상태 UI
- 통계 정보 표시 (전체/완료/진행중 개수, 완료율)

### 3. TodoForm
할 일을 추가하거나 편집하는 폼 다이얼로그 컴포넌트입니다.

**주요 기능:**
- 제목, 설명, 우선순위, 마감일, 카테고리 입력
- AI 자동 생성 기능 (자연어 → 구조화된 데이터)
- 기본 카테고리 선택 + 커스텀 카테고리 추가
- 편집 모드 지원
- 유효성 검사

## 🚀 사용 예제

### 기본 사용법

```tsx
'use client';

import { TodoCard, TodoList, TodoForm } from '@/components/todo';
import { useState } from 'react';
import type { Todo, TodoInput } from '@/types/todo';

export default function TodoPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // 할 일 추가/수정
  const handleSubmit = async (data: TodoInput) => {
    if (editingTodo) {
      // 수정 로직
      const updated = { ...editingTodo, ...data };
      setTodos(todos.map(t => t.id === editingTodo.id ? updated : t));
    } else {
      // 추가 로직
      const newTodo: Todo = {
        id: crypto.randomUUID(),
        user_id: 'user-id',
        ...data,
        description: data.description || null,
        due_date: data.due_date || null,
        created_date: new Date().toISOString(),
        completed: false,
      };
      setTodos([...todos, newTodo]);
    }
    setEditingTodo(null);
  };

  // 완료 상태 토글
  const handleToggleComplete = async (id: string, completed: boolean) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed } : t));
  };

  // 수정
  const handleEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setIsFormOpen(true);
  };

  // 삭제
  const handleDelete = async (id: string) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  // AI 생성 (예제)
  const handleAiGenerate = async (prompt: string) => {
    // Google Gemini API 호출
    const response = await fetch('/api/ai/generate', {
      method: 'POST',
      body: JSON.stringify({ prompt }),
    });
    return response.json();
  };

  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold mb-8">할 일 관리</h1>
      
      {/* 할 일 추가 버튼 */}
      <button onClick={() => setIsFormOpen(true)}>
        할 일 추가
      </button>

      {/* 할 일 목록 */}
      <TodoList
        todos={todos}
        isLoading={isLoading}
        error={error}
        onToggleComplete={handleToggleComplete}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onAdd={() => setIsFormOpen(true)}
      />

      {/* 할 일 폼 */}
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
```

### Supabase와 함께 사용

```tsx
'use client';

import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import { TodoList, TodoForm } from '@/components/todo';
import { useEffect, useState } from 'react';
import type { Todo, TodoInput } from '@/types/todo';

export default function TodoPage() {
  const supabase = createClientComponentClient();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 할 일 목록 불러오기
  useEffect(() => {
    const fetchTodos = async () => {
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('todos')
          .select('*')
          .order('created_date', { ascending: false });

        if (error) throw error;
        setTodos(data || []);
      } catch (error) {
        console.error('할 일 불러오기 실패:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTodos();
  }, [supabase]);

  // 할 일 추가
  const handleSubmit = async (data: TodoInput) => {
    const { data: newTodo, error } = await supabase
      .from('todos')
      .insert([data])
      .select()
      .single();

    if (error) throw error;
    setTodos([newTodo, ...todos]);
  };

  // 완료 상태 토글
  const handleToggleComplete = async (id: string, completed: boolean) => {
    const { error } = await supabase
      .from('todos')
      .update({ completed })
      .eq('id', id);

    if (error) throw error;
    setTodos(todos.map(t => t.id === id ? { ...t, completed } : t));
  };

  // 삭제
  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id);

    if (error) throw error;
    setTodos(todos.filter(t => t.id !== id));
  };

  return (
    <TodoList
      todos={todos}
      isLoading={isLoading}
      onToggleComplete={handleToggleComplete}
      onDelete={handleDelete}
    />
  );
}
```

## 🎨 커스터마이징

### 우선순위 색상 변경

`types/todo.ts` 파일의 `PRIORITY_CONFIG`를 수정하세요:

```typescript
export const PRIORITY_CONFIG = {
  high: {
    label: '높음',
    color: 'var(--priority-high)',
    bgColor: 'bg-red-100 dark:bg-red-950',
    textColor: 'text-red-700 dark:text-red-300',
    borderColor: 'border-red-200 dark:border-red-800',
  },
  // ...
};
```

### 기본 카테고리 변경

`types/todo.ts` 파일의 `DEFAULT_CATEGORIES`를 수정하세요:

```typescript
export const DEFAULT_CATEGORIES = ['업무', '개인', '학습', '건강', '취미'] as const;
```

## 📋 타입 정의

자세한 타입 정의는 `types/todo.ts` 파일을 참조하세요.

## ✨ 주요 특징

- ✅ **프로젝트 규칙 준수**: 화살표 함수, 한글 주석, TypeScript strict 모드
- ✅ **사용자 경험**: 로딩/빈상태/오류 상태 UI 제공
- ✅ **접근성**: ARIA 레이블, 키보드 네비게이션 지원
- ✅ **반응형**: 모바일/태블릿/데스크톱 지원
- ✅ **다크 모드**: 자동 지원
- ✅ **브랜드 컬러**: 전역 스타일 적용

## 🔗 관련 파일

- `types/todo.ts` - Todo 타입 정의
- `app/globals.css` - 전역 스타일 (브랜드 컬러)
- `docs/PRD.md` - 제품 요구사항 문서
- `.cursor/rules/project-rules.mdc` - 프로젝트 개발 규칙
