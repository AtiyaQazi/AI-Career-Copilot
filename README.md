# Karynto — AI Career Copilot

Karynto is a Next.js career-intelligence product that turns one Career Twin profile into connected career actions.

## Completed system

- Firebase email/password authentication + email verification
- Consistent Career Twin profile schema across onboarding, dashboard, Career Twin, Skill Gap and Roadmap
- Dynamic target-role readiness scoring
- Role-aware skill aliases and matching
- Skill Gap Radar with strengths, gaps and next priorities
- Resume Intelligence API for PDF, DOCX/DOC and TXT extraction
- Resume analysis covering target-role skill alignment, resume sections, score, strengths, weak areas and suggestions
- Dashboard resume upload + paste flow connected to the analysis API
- Career Simulator for comparing target roles
- Interview Lab with saved answers and structured feedback based on evidence, action, result, technical signals and answer length
- 90-Day Roadmap generated from the user's actual target role and missing skills
- Role-specific project recommendation generated from the same Career Twin data
- Progress persistence for profile and interview work
- Sign-out clears local career data and Firebase auth
- Responsive UI preserved around the existing visual language

## Run locally

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

## Environment

Copy `.env.local.example` to `.env.local` and provide the Firebase values.

## Production checklist

Before launch:

1. Enable Email/Password authentication in Firebase.
2. Confirm the authorized domains in Firebase Authentication.
3. Test signup → verification → signin → onboarding → Career Twin → every intelligence module.
4. Test PDF, DOCX and TXT resume files.
5. Test the app on mobile widths.
6. Deploy and run one final production smoke test.
7. If multi-device persistence is required, move Career Twin/interview/roadmap progress from localStorage to Firestore.

## Architecture

The shared career intelligence logic lives in `lib/career-intelligence.ts`. This keeps role requirements, aliases, readiness calculations, project generation, roadmap generation and interview feedback consistent instead of duplicating business rules across pages.
