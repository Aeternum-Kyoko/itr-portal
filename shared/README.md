# Shared — TypeScript Contracts

Type-safe contracts shared between frontend and backend.

## Usage

Both `backend/tsconfig.json` and `frontend/tsconfig.json` have a path alias:
```json
"paths": { "@caos/contracts": ["../shared/index.ts"] }
```

Import in either frontend or backend:
```ts
import type { UserDto, ApiResponse, TaxInputDto } from '@caos/contracts';
```

## Contents

- **Auth types:** `UserDto`, `AuthResponseDto`, `LoginDto`, `RegisterDto`
- **Tax types:** `TaxInputDto`, `TaxBreakdownDto`, `TaxCompareResultDto`, `AssessmentYear`
- **Practice types:** `PracticeCaseDto`, `PracticeAttemptDto`, `SubmitAttemptDto`
- **Quiz types:** `QuizSubmitDto`, `QuizAnswerDto`
- **Challenge types:** `ChallengeSubmitDto`
- **Leaderboard types:** `LeaderboardEntryDto`
- **Stats types:** `UserStatsDto`
- **Recommendation types:** `RecommendationDto`, `RecommendationReportDto`
- **API wrapper:** `ApiResponse<T>`, `ApiErrorResponse`
