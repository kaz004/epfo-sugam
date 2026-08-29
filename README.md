# EPFO Sugam

EPFO Sugam is a full-stack, mobile-first hackathon prototype for guided EPFO-style citizen journeys. It is an intelligent accessibility and error-prevention layer, not an official government system.

## Features

- Mock UAN login with session cookies and profile-level authorization.
- Multilingual interface for English, Hindi, Hinglish, Tamil, and Telugu.
- EPFO-inspired service gateway, utility strip, and accessibility text-size controls.
- Task-oriented assistant with deterministic mock AI intent routing.
- Document intelligence pipeline with quality checks, field confidence, and validation.
- Profile mismatch detection, correction preparation, claim status explanation, grievance drafting, and multiple Member ID views.
- Offline-first browser outbox with idempotent backend sync.
- PWA shell, responsive layout, safe errors, request IDs, CORS/security headers, and structured logs.

## Tech Stack

- Frontend: static HTML/CSS/JavaScript PWA.
- Backend: Node.js native HTTP server.
- Persistence: JSON-file database behind repository abstractions in `work/data/`.
- AI: provider interface with mock provider by default and OpenAI adapter boundary for future configured use.
- Tests: Node built-in test runner.

## Local Setup

```bash
npm.cmd run db:setup
npm.cmd run dev
```

Open `http://localhost:4173`.

## Production Run

```bash
npm.cmd run build
npm.cmd run start:win
```

## Vercel Deployment

The repository includes `vercel.json` and `api/index.js` so the static frontend,
submission assets, and backend API can deploy together.

```bash
npm.cmd run build
npx vercel --prod
```

Set these environment variables in Vercel:

```text
NODE_ENV=production
AI_PROVIDER=mock
DEMO_OTP=123456
SESSION_SECRET=<random-long-string>
ALLOWED_ORIGIN=https://<your-vercel-domain>
```

## Optional Narrated Video

The checked-in video is captioned. To generate a high-quality TTS voiceover audio file,
set `OPENAI_API_KEY` locally and run:

```bash
npm.cmd run video:tts
```

## Demo Credentials

- Mock UAN: `100987654321`
- Demo OTP: `123456`

All records are fictional.

## Test Commands

```bash
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run test
npm.cmd run test:integration
npm.cmd run test:e2e
npm.cmd run test:a11y
npm.cmd run build
```

Run everything:

```bash
npm.cmd run quality
```

## Demo Scenarios

1. Log in with the demo UAN and OTP.
2. Use the hero phrase: `Mera naam galat hai aur PF ka paisa bhi nikalna hai`.
3. Review the detected ambiguity and name mismatch.
4. Upload the mock identity document.
5. Review extracted fields.
6. Prepare the simulated correction submission.
7. Confirm the Demo Mode notice: no request was sent to EPFO.

Offline demo:

1. Use Demo controls to simulate an offline draft.
2. See the operation appear in the outbox as `PENDING_SYNC`.
3. Return online by refreshing or reconnecting, then run Sync queue.
4. Duplicate submissions are rejected through idempotency keys.

## What Changed In The Polished UI Pass

- Added an official-service-style utility strip with A-/A/A+ text controls.
- Reworked the dashboard into a clearer service gateway inspired by EPFO's public homepage patterns.
- Added visible prototype status for mock EPFO data, mock AI provider, and offline readiness.
- Changed Hindi from Hinglish to Devanagari UI labels and fixed Tamil/Telugu rendering checks.
- Added an in-app "What changed" section so demo presenters can explain the upgrade quickly.

## Hackathon Positioning

EPFO Sugam solves one clear citizen problem: PF workflows become confusing when profile data,
documents, claim terminology, and connectivity issues collide. Instead of asking users to
understand forms first, the prototype lets them say what they need, verifies mock profile data,
highlights mismatches, extracts document fields, and prepares a reviewed mock submission.

Codex was used meaningfully to build, test, polish, and verify the full-stack application.
The runnable app is powered by deterministic mock AI by default and has an OpenAI adapter
boundary for server-side model use. NVIDIA-hosted models can be added as another adapter, but
for this hackathon the safest primary story is Codex plus OpenAI-ready architecture.

## AI Architecture

The UI calls backend APIs only. The backend calls `assistantService`, which delegates to an AI provider interface. `AI_PROVIDER=mock` keeps the complete journey deterministic. `AI_PROVIDER=openai` is isolated behind an adapter and requires server-side environment variables; the browser never receives API keys.

## Offline Architecture

Draft operations are stored in browser local storage as an outbox with IDs, profile references, payload versions, retry counts, and statuses. The backend `/api/v1/sync` endpoint validates authorization and idempotency before accepting operations.

## Security Considerations

The prototype includes request validation, profile authorization, HttpOnly session cookies, safe error responses, upload metadata validation, request IDs, security headers, and mock-only government adapters. It does not perform Aadhaar authentication, real EPFO submission, banking verification, employer approval, or financial transactions.

## Reset

```bash
npm.cmd run demo:reset
```

## Future Production Architecture

Future official integrations would replace repository and government adapter interfaces with authorized EPFO, identity, employer, banking, and grievance-system connectors. Those integrations require official authorization and are intentionally not simulated as live connections here.
