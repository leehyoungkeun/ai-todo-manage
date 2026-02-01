# Supabase 설정 가이드

Next.js 15 App Router와 @supabase/ssr을 사용한 Supabase 클라이언트 설정입니다.

## 📁 파일 구조

```
lib/supabase/
├── client.ts       # 클라이언트 컴포넌트용
├── server.ts       # 서버 컴포넌트용
├── middleware.ts   # Middleware용
├── index.ts        # 모듈 내보내기
└── README.md       # 이 파일
```

## 🔧 환경 변수 설정

`.env.local` 파일을 프로젝트 루트에 생성하고 다음 내용을 추가하세요:

```env
# Supabase 프로젝트 URL
NEXT_PUBLIC_SUPABASE_URL=your-project-url

# Supabase Anon/Public API Key
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-anon-key
```

### 환경 변수 확인 방법

1. [Supabase 대시보드](https://supabase.com/dashboard) 접속
2. 프로젝트 선택
3. Settings → API 메뉴로 이동
4. **Project URL**과 **anon public** 키 복사

## 📦 패키지 설치 확인

다음 패키지가 설치되어 있어야 합니다:

```bash
npm install @supabase/supabase-js @supabase/ssr
```

## 🚀 사용 방법

### 1. 클라이언트 컴포넌트에서 사용

```tsx
'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

export default function ClientComponent() {
  const [user, setUser] = useState(null);
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();
  }, []);

  return <div>User: {user?.email}</div>;
}
```

### 2. 서버 컴포넌트에서 사용

```tsx
import { createClient } from '@/lib/supabase/server';

export default async function ServerComponent() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return <div>User: {user?.email}</div>;
}
```

### 3. Server Actions에서 사용

```tsx
'use server';

import { createClient } from '@/lib/supabase/server';

export const getTodos = async () => {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('todos')
    .select('*');

  if (error) throw error;
  return data;
};
```

### 4. Route Handlers에서 사용

```tsx
// app/api/todos/route.ts
import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET() {
  const supabase = await createClient();
  
  const { data, error } = await supabase
    .from('todos')
    .select('*');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}
```

## 🔐 인증 예제

### 로그인

```tsx
'use client';

import { createClient } from '@/lib/supabase/client';

const handleLogin = async (email: string, password: string) => {
  const supabase = createClient();
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    console.error('로그인 실패:', error.message);
    return;
  }

  console.log('로그인 성공:', data.user);
};
```

### 회원가입

```tsx
'use client';

import { createClient } from '@/lib/supabase/client';

const handleSignup = async (email: string, password: string) => {
  const supabase = createClient();
  
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    console.error('회원가입 실패:', error.message);
    return;
  }

  console.log('회원가입 성공:', data.user);
};
```

### 로그아웃

```tsx
'use client';

import { createClient } from '@/lib/supabase/client';

const handleLogout = async () => {
  const supabase = createClient();
  
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error('로그아웃 실패:', error.message);
    return;
  }

  console.log('로그아웃 성공');
};
```

### 현재 사용자 확인

```tsx
'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

export default function UserProfile() {
  const [user, setUser] = useState(null);
  const supabase = createClient();

  useEffect(() => {
    // 현재 사용자 가져오기
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };

    getUser();

    // 인증 상태 변경 구독
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  if (!user) return <div>로그인이 필요합니다</div>;

  return <div>안녕하세요, {user.email}님!</div>;
}
```

## 🛡️ Middleware

`middleware.ts` 파일이 프로젝트 루트에 생성되어 있습니다.
이 파일은 모든 요청에서 자동으로 Supabase 세션을 갱신합니다.

```tsx
// middleware.ts
import { updateSession } from '@/lib/supabase/middleware';

export const middleware = async (request: NextRequest) => {
  return await updateSession(request);
};
```

## 📊 데이터베이스 작업 예제

### 조회 (Read)

```tsx
const supabase = createClient();

// 전체 조회
const { data, error } = await supabase
  .from('todos')
  .select('*');

// 조건부 조회
const { data, error } = await supabase
  .from('todos')
  .select('*')
  .eq('user_id', userId)
  .eq('completed', false);

// 정렬 및 제한
const { data, error } = await supabase
  .from('todos')
  .select('*')
  .order('created_date', { ascending: false })
  .limit(10);
```

### 추가 (Create)

```tsx
const supabase = createClient();

const { data, error } = await supabase
  .from('todos')
  .insert([
    {
      title: '새 할 일',
      description: '설명',
      priority: 'high',
      category: ['업무'],
    },
  ])
  .select();
```

### 수정 (Update)

```tsx
const supabase = createClient();

const { data, error } = await supabase
  .from('todos')
  .update({ completed: true })
  .eq('id', todoId)
  .select();
```

### 삭제 (Delete)

```tsx
const supabase = createClient();

const { data, error } = await supabase
  .from('todos')
  .delete()
  .eq('id', todoId);
```

## 🔄 실시간 구독

```tsx
'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect } from 'react';

export default function RealtimeComponent() {
  const supabase = createClient();

  useEffect(() => {
    // 실시간 구독
    const channel = supabase
      .channel('todos')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'todos',
        },
        (payload) => {
          console.log('변경 감지:', payload);
        }
      )
      .subscribe();

    // 정리
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return <div>실시간 데이터 구독 중...</div>;
}
```

## ⚠️ 주의사항

1. **환경 변수**: 반드시 `NEXT_PUBLIC_` 접두사를 사용해야 클라이언트에서 접근 가능
2. **서버/클라이언트 구분**: 적절한 클라이언트를 사용하세요
   - 클라이언트 컴포넌트 → `@/lib/supabase/client`
   - 서버 컴포넌트 → `@/lib/supabase/server`
3. **쿠키**: 서버 클라이언트는 쿠키를 통해 세션을 관리합니다
4. **Middleware**: 자동으로 세션을 갱신하므로 별도 설정 불필요

## 🔗 참고 자료

- [Supabase 공식 문서](https://supabase.com/docs)
- [Next.js와 Supabase 연동](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [@supabase/ssr 패키지](https://github.com/supabase/auth-helpers)
