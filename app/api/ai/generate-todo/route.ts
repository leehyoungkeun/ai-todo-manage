import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

/**
 * AI 기반 할 일 생성 API
 * 자연어 입력을 구조화된 할 일 데이터로 변환
 */
export async function POST(request: NextRequest) {
  try {
    // 환경 변수 확인 및 로깅
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      console.error('[AI 생성] 환경 변수 누락: GOOGLE_GENERATIVE_AI_API_KEY');
      return NextResponse.json(
        { error: 'AI 서비스가 설정되지 않았습니다.' },
        { status: 500 }
      );
    }

    console.log('[AI 생성] API 키 확인됨, 길이:', apiKey.length);

    // 요청 데이터 파싱
    const body = await request.json();
    const { prompt } = body;

    // 입력 검증
    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return NextResponse.json(
        { error: '할 일 내용을 입력해주세요.' },
        { status: 400 }
      );
    }

    if (prompt.length > 500) {
      return NextResponse.json(
        { error: '입력이 너무 깁니다. (최대 500자)' },
        { status: 400 }
      );
    }

    console.log('[AI 생성] 요청:', prompt);

    // 현재 날짜/시간 정보
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().split(' ')[0].substring(0, 5);
    const dayOfWeek = ['일', '월', '화', '수', '목', '금', '토'][now.getDay()];

    // Google AI Provider 초기화 (API 키 명시적 전달)
    const google = createGoogleGenerativeAI({
      apiKey: apiKey,
    });

    console.log('[AI 생성] 모델 초기화 완료, 모델: gemini-2.5-flash');

    // Gemini API 호출 - gemini-2.5-flash 모델 사용
    const result = await generateObject({
      model: google('gemini-2.5-flash'),
      schema: z.object({
        title: z.string().describe('할 일 제목 (간결하고 명확하게, 최대 100자)'),
        description: z.string().nullable().describe('할 일 설명 (상세 내용, 없으면 null)'),
        due_date: z.string().nullable().describe('마감일 (YYYY-MM-DD 형식, 없으면 null)'),
        priority: z.enum(['high', 'medium', 'low']).describe('우선순위 (high: 긴급/중요, medium: 보통, low: 낮음)'),
        category: z.array(z.string()).describe('카테고리 (예: 업무, 개인, 학습, 운동, 쇼핑 등)'),
      }),
      prompt: `당신은 할 일 관리 전문가입니다. 사용자의 자연어 입력을 분석하여 구조화된 할 일 데이터를 생성해주세요.

**현재 시간 정보:**
- 날짜: ${currentDate} (${dayOfWeek}요일)
- 시간: ${currentTime}

**사용자 입력:**
"${prompt}"

**변환 규칙:**

1. **제목 (title)**
   - 핵심 행동을 간결하게 표현 (동사 포함)
   - 불필요한 수식어 제거
   - 최대 100자

2. **설명 (description)**
   - 제목에 포함되지 않은 추가 정보
   - 구체적인 세부사항, 참고사항
   - 없으면 null

3. **마감일 (due_date)**
   - 날짜 표현 감지: "오늘", "내일", "다음주 월요일", "1월 16일", "3일 후" 등
   - YYYY-MM-DD 형식으로 변환
   - 현재 날짜: ${currentDate}
   - 날짜 정보가 없으면 null

4. **우선순위 (priority)**
   - high: "긴급", "중요", "빨리", "급히", "꼭", "반드시", "asap", 마감 임박(오늘/내일)
   - medium: 일반적인 할 일, 특별한 강조 없음
   - low: "나중에", "여유있을 때", "천천히", "참고"

5. **카테고리 (category)**
   - 내용 기반으로 1-3개 선택
   - 예시: ["업무"], ["개인", "건강"], ["학습", "개발"]
   - 한글로 작성
   - 일반적인 카테고리: 업무, 개인, 학습, 운동, 건강, 쇼핑, 가족, 취미, 여행, 재무

**예시:**

입력: "내일 오후 3시까지 중요한 팀 회의 준비하기"
출력:
{
  "title": "팀 회의 준비",
  "description": "중요한 회의를 위한 자료 준비",
  "due_date": "계산된 내일 날짜",
  "priority": "high",
  "category": ["업무"]
}

입력: "운동화 사러 가기"
출력:
{
  "title": "운동화 구매",
  "description": null,
  "due_date": null,
  "priority": "low",
  "category": ["쇼핑"]
}

이제 위 규칙에 따라 사용자 입력을 분석하여 JSON 객체를 생성해주세요.`,
    });

    console.log('[AI 생성] 성공:', result.object);

    return NextResponse.json({
      success: true,
      data: result.object,
    });
  } catch (error: any) {
    console.error('[AI 생성] 오류 상세:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      cause: error.cause,
    });

    // 에러 메시지 파싱
    let errorMessage = 'AI 생성 중 오류가 발생했습니다.';
    
    if (error.message?.includes('API key') || error.message?.includes('API_KEY')) {
      errorMessage = 'AI API 키가 유효하지 않습니다.';
    } else if (error.message?.includes('quota') || error.message?.includes('limit')) {
      errorMessage = 'AI 서비스 사용량이 초과되었습니다.';
    } else if (error.message?.includes('timeout')) {
      errorMessage = 'AI 서비스 응답 시간이 초과되었습니다.';
    } else if (error.message?.includes('model') || error.message?.includes('not found')) {
      errorMessage = 'AI 모델을 찾을 수 없습니다.';
    } else if (error.message?.includes('400') || error.message?.includes('Bad Request')) {
      errorMessage = '잘못된 요청입니다. 입력을 확인해주세요.';
    } else if (error.message?.includes('401') || error.message?.includes('Unauthorized')) {
      errorMessage = 'AI 서비스 인증에 실패했습니다.';
    } else if (error.message?.includes('403') || error.message?.includes('Forbidden')) {
      errorMessage = 'AI 서비스 접근이 거부되었습니다.';
    } else if (error.message?.includes('429') || error.message?.includes('Too Many Requests')) {
      errorMessage = '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.';
    }

    return NextResponse.json(
      { 
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? {
          message: error.message,
          name: error.name,
          stack: error.stack?.split('\n').slice(0, 5).join('\n'),
        } : undefined 
      },
      { status: 500 }
    );
  }
}
