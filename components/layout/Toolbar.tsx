'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { type Priority, type TodoSortBy } from '@/types/todo';
import { Filter, Search, SortAsc, X } from 'lucide-react';
import { useState } from 'react';

/**
 * 검색, 필터, 정렬 기능을 제공하는 툴바 컴포넌트
 */
interface ToolbarProps {
  /** 검색어 */
  searchQuery?: string;
  /** 검색어 변경 핸들러 */
  onSearchChange?: (query: string) => void;
  /** 선택된 상태 필터 */
  statusFilter?: 'all' | 'completed' | 'pending' | 'overdue';
  /** 상태 필터 변경 핸들러 */
  onStatusFilterChange?: (status: 'all' | 'completed' | 'pending' | 'overdue') => void;
  /** 선택된 우선순위 필터 */
  priorityFilter?: Priority[];
  /** 우선순위 필터 변경 핸들러 */
  onPriorityFilterChange?: (priorities: Priority[]) => void;
  /** 정렬 기준 */
  sortBy?: TodoSortBy;
  /** 정렬 기준 변경 핸들러 */
  onSortChange?: (sortBy: TodoSortBy) => void;
}

export const Toolbar = ({
  searchQuery = '',
  onSearchChange,
  statusFilter = 'all',
  onStatusFilterChange,
  priorityFilter = [],
  onPriorityFilterChange,
  sortBy = 'created_date',
  onSortChange,
}: ToolbarProps) => {
  const [showFilters, setShowFilters] = useState(false);

  // 우선순위 토글
  const handlePriorityToggle = (priority: Priority) => {
    if (!onPriorityFilterChange) return;
    
    if (priorityFilter.includes(priority)) {
      onPriorityFilterChange(priorityFilter.filter((p) => p !== priority));
    } else {
      onPriorityFilterChange([...priorityFilter, priority]);
    }
  };

  // 필터 초기화
  const handleResetFilters = () => {
    onStatusFilterChange?.('all');
    onPriorityFilterChange?.([]);
  };

  // 활성 필터 개수
  const activeFiltersCount = 
    (statusFilter !== 'all' ? 1 : 0) + 
    priorityFilter.length;

  return (
    <div className="space-y-4">
      {/* 메인 툴바 */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* 검색 입력 */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="할 일 검색..."
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            className="pl-9 pr-4"
          />
        </div>

        {/* 필터 버튼 */}
        <Button
          variant={showFilters ? 'default' : 'outline'}
          onClick={() => setShowFilters(!showFilters)}
          className="relative"
        >
          <Filter className="h-4 w-4 mr-2" />
          필터
          {activeFiltersCount > 0 && (
            <Badge
              variant="secondary"
              className="ml-2 h-5 w-5 p-0 flex items-center justify-center rounded-full"
            >
              {activeFiltersCount}
            </Badge>
          )}
        </Button>

        {/* 정렬 선택 */}
        <Select value={sortBy} onValueChange={(value) => onSortChange?.(value as TodoSortBy)}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SortAsc className="h-4 w-4 mr-2" />
            <SelectValue placeholder="정렬 기준" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="priority">우선순위순</SelectItem>
            <SelectItem value="due_date">마감일순</SelectItem>
            <SelectItem value="created_date">생성일순</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 필터 패널 */}
      {showFilters && (
        <div className="p-4 border rounded-lg bg-muted/30 space-y-4 animate-in slide-in-from-top-2">
          {/* 상태 필터 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">상태</label>
              {activeFiltersCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleResetFilters}
                  className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3 w-3 mr-1" />
                  초기화
                </Button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={statusFilter === 'all' ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => onStatusFilterChange?.('all')}
              >
                전체
              </Badge>
              <Badge
                variant={statusFilter === 'pending' ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => onStatusFilterChange?.('pending')}
              >
                진행중
              </Badge>
              <Badge
                variant={statusFilter === 'completed' ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => onStatusFilterChange?.('completed')}
              >
                완료
              </Badge>
              <Badge
                variant={statusFilter === 'overdue' ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => onStatusFilterChange?.('overdue')}
              >
                지연
              </Badge>
            </div>
          </div>

          {/* 우선순위 필터 */}
          <div className="space-y-2">
            <label className="text-sm font-medium">우선순위</label>
            <div className="flex flex-wrap gap-2">
              <Badge
                variant={priorityFilter.includes('high') ? 'default' : 'outline'}
                className="cursor-pointer bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800 hover:bg-red-200 dark:hover:bg-red-900"
                onClick={() => handlePriorityToggle('high')}
              >
                높음
              </Badge>
              <Badge
                variant={priorityFilter.includes('medium') ? 'default' : 'outline'}
                className="cursor-pointer bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 hover:bg-amber-200 dark:hover:bg-amber-900"
                onClick={() => handlePriorityToggle('medium')}
              >
                보통
              </Badge>
              <Badge
                variant={priorityFilter.includes('low') ? 'default' : 'outline'}
                className="cursor-pointer bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-700"
                onClick={() => handlePriorityToggle('low')}
              >
                낮음
              </Badge>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
