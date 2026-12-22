# Question Bank Documentation

## Overview

LicenseLearn includes **215 structured, unique questions** distributed across all 4 levels:

| File | Level | Difficulty | Count | Focus |
| --- | --- | --- | --- | --- |
| `src/data/questionsL1.ts` | 1 | Easy | 50 | Indian traffic signs (IRC:67), shapes, meanings, colour coding |
| `src/data/questionsL2.ts` | 2 | Medium | 75 | All 20 traffic law & safety topics + True/False statements |
| `src/data/questionsL3.ts` | 3 | Hard | 45 | Practical road scenarios, emergencies, weather & defensive driving |
| `src/data/questionsL4.ts` | 4 | Advanced | 45 | RTO mock exam prep, MV Act principles, legal documents & road markings |

## Schema (`Question` in `src/types/index.ts`)

```ts
interface Question {
  id: string;                 // Unique ID (e.g. L1-001)
  text: string;               // Prompt displayed to the learner
  signId?: string;            // Optional ID matching src/data/signs.ts & TrafficSignSVG
  options: string[];          // 4 options (MCQ) or 2 options (True/False)
  correctAnswer: number;      // Zero-based index into options
  explanation: string;        // Factually accurate educational rationale
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Advanced';
  category: QuestionCategory; // 1 of 8 core categories
  level: 1 | 2 | 3 | 4;
  type: 'mcq' | 'truefalse';
  topic?: string;             // Subtopic tag (used for L2 coverage)
  scope: 'General Road Safety' | 'MV Act / IRC:67' | 'State-Configurable';
}
```

## Educational Sources & Scope Tagging

Content is written from established Indian road-safety principles and official transport standards:

- **IRC:67** (Code of Practice for Road Signs, Indian Roads Congress)
- **Motor Vehicles Act, 1988** & **Motor Vehicles (Amendment) Act, 2019**
- **Central Motor Vehicles Rules (CMVR), 1989** (including DigiLocker/mParivahan e-documents, LL display rules, BIS helmets)
- **General defensive driving safety practices** (2-second / 4-second following rule, wet weather, fatigue, night driving)

Every question carries a `scope` badge distinguishing general safety habits from statutory rules and state-configurable requirements.

## Validation

Run:

```bash
npm run validate-bank
```

`scripts/validate-bank.mjs` verifies:
- Total question count ≥ 200
- Unique question IDs and question prompts
- No duplicate answer options within any question
- Valid `correctAnswer` bounds
- Non-empty explanations
- Valid `signId` references matching `src/data/signs.ts`
- All 20 required Level 2 topics covered
- All 10 required Level 3 scenarios present
