import { type Todo } from '@/types/todo';

/**
 * 테스트용 Mock 할 일 데이터
 */
export const mockTodos: Todo[] = [
  {
    id: '1',
    user_id: 'user-1',
    title: '프로젝트 기획서 작성',
    description: 'AI Todo Manager 프로젝트의 상세 기획서를 작성하고 팀원들과 공유합니다.',
    created_date: new Date('2024-01-15T09:00:00').toISOString(),
    due_date: new Date('2024-01-20T18:00:00').toISOString(),
    priority: 'high',
    category: ['업무', '기획'],
    completed: false,
  },
  {
    id: '2',
    user_id: 'user-1',
    title: '운동하기',
    description: '헬스장에서 1시간 운동하기',
    created_date: new Date('2024-01-16T07:00:00').toISOString(),
    due_date: new Date('2024-01-16T19:00:00').toISOString(),
    priority: 'medium',
    category: ['건강', '개인'],
    completed: true,
  },
  {
    id: '3',
    user_id: 'user-1',
    title: 'React 공부',
    description: 'Next.js 15 App Router 공식 문서 읽고 실습하기',
    created_date: new Date('2024-01-14T10:00:00').toISOString(),
    due_date: new Date('2024-01-25T23:59:00').toISOString(),
    priority: 'medium',
    category: ['학습', '개발'],
    completed: false,
  },
  {
    id: '4',
    user_id: 'user-1',
    title: '장보기',
    description: '마트에서 이번 주 식재료 구매하기',
    created_date: new Date('2024-01-17T08:00:00').toISOString(),
    due_date: new Date('2024-01-18T20:00:00').toISOString(),
    priority: 'low',
    category: ['개인', '생활'],
    completed: false,
  },
  {
    id: '5',
    user_id: 'user-1',
    title: '팀 회의 준비',
    description: '주간 스프린트 리뷰 회의 자료 준비 및 발표 연습',
    created_date: new Date('2024-01-15T14:00:00').toISOString(),
    due_date: new Date('2024-01-19T10:00:00').toISOString(),
    priority: 'high',
    category: ['업무', '회의'],
    completed: true,
  },
  {
    id: '6',
    user_id: 'user-1',
    title: 'UI 디자인 리뷰',
    description: '새로운 대시보드 UI 디자인을 검토하고 피드백 작성',
    created_date: new Date('2024-01-16T11:00:00').toISOString(),
    due_date: new Date('2024-01-22T17:00:00').toISOString(),
    priority: 'medium',
    category: ['업무', '디자인'],
    completed: false,
  },
  {
    id: '7',
    user_id: 'user-1',
    title: '독서하기',
    description: '클린 코드 책 3장까지 읽기',
    created_date: new Date('2024-01-13T20:00:00').toISOString(),
    due_date: new Date('2024-01-21T23:59:00').toISOString(),
    priority: 'low',
    category: ['학습', '취미'],
    completed: false,
  },
  {
    id: '8',
    user_id: 'user-1',
    title: '버그 수정',
    description: '로그인 페이지 반응형 레이아웃 버그 수정',
    created_date: new Date('2024-01-17T15:00:00').toISOString(),
    due_date: new Date('2024-01-18T12:00:00').toISOString(),
    priority: 'high',
    category: ['업무', '개발'],
    completed: false,
  },
];

/**
 * Mock 사용자 데이터
 */
export const mockUser = {
  id: 'user-1',
  email: 'james@example.com',
  name: '제임스',
  avatar: undefined,
};
