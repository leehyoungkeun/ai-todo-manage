/**
 * Todo 관련 타입 정의
 * PRD 문서의 할 일 필드 정의를 기반으로 작성
 */

/**
 * 우선순위 타입
 */
export type Priority = 'high' | 'medium' | 'low';

/**
 * 할 일 데이터 타입
 */
export interface Todo {
  /** 할 일 고유 ID */
  id: string;
  /** 사용자 ID */
  user_id: string;
  /** 할 일 제목 */
  title: string;
  /** 할 일 설명 */
  description: string | null;
  /** 생성일 */
  created_date: string;
  /** 마감일 */
  due_date: string | null;
  /** 우선순위 (high / medium / low) */
  priority: Priority;
  /** 카테고리 (업무 / 개인 / 학습 등) */
  category: string[];
  /** 완료 여부 */
  completed: boolean;
}

/**
 * 할 일 생성/수정을 위한 입력 타입
 */
export interface TodoInput {
  /** 할 일 제목 */
  title: string;
  /** 할 일 설명 */
  description?: string;
  /** 마감일 */
  due_date?: string;
  /** 우선순위 */
  priority: Priority;
  /** 카테고리 */
  category: string[];
}

/**
 * 할 일 필터 옵션
 */
export interface TodoFilter {
  /** 우선순위 필터 */
  priority?: Priority[];
  /** 카테고리 필터 */
  category?: string[];
  /** 완료 상태 필터 */
  status?: 'all' | 'completed' | 'pending' | 'overdue';
}

/**
 * 할 일 정렬 옵션
 */
export type TodoSortBy = 'priority' | 'due_date' | 'created_date';

/**
 * 우선순위별 표시 정보
 */
export const PRIORITY_CONFIG = {
  high: {
    label: '높음',
    color: 'var(--priority-high)',
    bgColor: 'bg-red-100 dark:bg-red-950',
    textColor: 'text-red-700 dark:text-red-300',
    borderColor: 'border-red-200 dark:border-red-800',
  },
  medium: {
    label: '보통',
    color: 'var(--priority-medium)',
    bgColor: 'bg-amber-100 dark:bg-amber-950',
    textColor: 'text-amber-700 dark:text-amber-300',
    borderColor: 'border-amber-200 dark:border-amber-800',
  },
  low: {
    label: '낮음',
    color: 'var(--priority-low)',
    bgColor: 'bg-gray-100 dark:bg-gray-800',
    textColor: 'text-gray-700 dark:text-gray-300',
    borderColor: 'border-gray-200 dark:border-gray-700',
  },
} as const;

/**
 * 기본 카테고리 목록
 */
export const DEFAULT_CATEGORIES = ['업무', '개인', '학습', '건강', '취미'] as const;
