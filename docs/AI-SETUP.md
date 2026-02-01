# AI 할 일 생성 기능 설정 가이드

## 개요
Google Gemini API를 사용하여 자연어 입력을 구조화된 할 일 데이터로 자동 변환하는 기능입니다.

## 설정 방법

### 1. Google AI Studio에서 API 키 발급

1. **Google AI Studio 접속**: https://aistudio.google.com/apikey
2. **로그인**: Google 계정으로 로그인
3. **API 키 생성**:
   - "Get API key" 또는 "Create API key" 버튼 클릭
   - 새 프로젝트 생성 또는 기존 프로젝트 선택
   - API 키 복사

### 2. 환경 변수 설정

`.env.local` 파일에 API 키를 추가하세요:

```env
# Google AI (Gemini) API Key
GOOGLE_GENERATIVE_AI_API_KEY=your-api-key-here
```

**주의**: 
- API 키는 절대 Git에 커밋하지 마세요!
- `.env.local`은 `.gitignore`에 포함되어 있습니다.

### 3. 개발 서버 재시작

환경 변수를 추가한 후 개발 서버를 재시작하세요:

```bash
# 서버 중지 (Ctrl+C)
# 서버 재시작
npm run dev
```

## 사용 방법

### 1. 할 일 추가 버튼 클릭

메인 페이지에서 **"AI로 생성"** 버튼 클릭

### 2. 자연어로 할 일 입력

예시:
- "내일 오후 3시까지 중요한 팀 회의 준비하기"
- "다음주 월요일까지 프로젝트 보고서 작성"
- "운동화 사러 가기"
- "매주 수요일 오전 영어 공부"

### 3. AI 생성 버튼 클릭

입력한 내용을 분석하여 자동으로 다음 항목을 채웁니다:
- **제목**: 간결한 할 일 제목
- **설명**: 추가 세부사항
- **마감일**: 날짜 자동 계산
- **우선순위**: 문맥 기반 자동 판단
- **카테고리**: 내용 기반 분류

### 4. 확인 및 수정

AI가 생성한 내용을 확인하고 필요시 수정 후 저장

## AI 변환 규칙

### 제목 (title)
- 핵심 행동을 간결하게 표현
- 동사 포함, 불필요한 수식어 제거
- 최대 100자

### 설명 (description)
- 제목에 포함되지 않은 추가 정보
- 구체적인 세부사항, 참고사항
- 없으면 생략

### 마감일 (due_date)
날짜 표현 자동 감지:
- **절대 날짜**: "1월 16일", "2026-01-16"
- **상대 날짜**: "오늘", "내일", "모레", "3일 후"
- **요일**: "다음주 월요일", "이번주 금요일"
- 날짜 정보가 없으면 생략

### 우선순위 (priority)
- **high**: "긴급", "중요", "빨리", "급히", "꼭", "반드시", 마감 임박
- **medium**: 일반적인 할 일
- **low**: "나중에", "여유있을 때", "천천히"

### 카테고리 (category)
내용 기반 자동 분류:
- 업무, 개인, 학습, 운동, 건강, 쇼핑, 가족, 취미, 여행, 재무 등
- 1-3개 자동 선택

## 예시

### 예시 1: 업무 관련
**입력**: "내일 오후 3시까지 중요한 팀 회의 준비하기"

**출력**:
```json
{
  "title": "팀 회의 준비",
  "description": "중요한 회의를 위한 자료 준비",
  "due_date": "2026-02-01",
  "priority": "high",
  "category": ["업무"]
}
```

### 예시 2: 쇼핑
**입력**: "운동화 사러 가기"

**출력**:
```json
{
  "title": "운동화 구매",
  "description": null,
  "due_date": null,
  "priority": "low",
  "category": ["쇼핑"]
}
```

### 예시 3: 학습
**입력**: "다음주 월요일까지 TypeScript 튜토리얼 완료하기"

**출력**:
```json
{
  "title": "TypeScript 튜토리얼 완료",
  "description": null,
  "due_date": "2026-02-03",
  "priority": "medium",
  "category": ["학습", "개발"]
}
```

## 오류 해결

### "AI 서비스가 설정되지 않았습니다"
- `.env.local` 파일에 `GOOGLE_GENERATIVE_AI_API_KEY`가 있는지 확인
- 개발 서버를 재시작했는지 확인

### "AI API 키가 유효하지 않습니다"
- API 키가 올바르게 복사되었는지 확인
- Google AI Studio에서 API 키가 활성화되어 있는지 확인

### "AI 서비스 사용량이 초과되었습니다"
- Gemini API의 무료 할당량 확인
- Google Cloud Console에서 사용량 확인
- 필요시 유료 플랜으로 업그레이드

### "AI 생성 중 오류가 발생했습니다"
- 인터넷 연결 확인
- 개발자 콘솔(F12)에서 상세 오류 확인
- 입력이 너무 길지 않은지 확인 (최대 500자)

## API 사용량 정보

### Gemini 2.0 Flash (무료 티어)
- **분당 요청**: 15 RPM (Requests Per Minute)
- **일일 요청**: 1,500 RPD (Requests Per Day)
- **토큰 제한**: 
  - 입력: 분당 1,000,000 토큰
  - 출력: 분당 30,000 토큰

자세한 정보: https://ai.google.dev/pricing

## 기술 스택

- **AI 모델**: Google Gemini 2.0 Flash Experimental
- **AI SDK**: Vercel AI SDK (@ai-sdk/google)
- **백엔드**: Next.js API Routes
- **스키마 검증**: Zod
- **함수**: `generateObject` (구조화된 출력)

## 참고 자료

- [Google AI Studio](https://aistudio.google.com/)
- [Gemini API Documentation](https://ai.google.dev/docs)
- [Vercel AI SDK](https://sdk.vercel.ai/docs)
- [AI SDK Google Provider](https://sdk.vercel.ai/providers/ai-sdk-providers/google-generative-ai)
