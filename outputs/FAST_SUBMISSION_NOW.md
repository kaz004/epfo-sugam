# EPFO Sugam Fast Submission

## Use This As The Video Link After Vercel

```text
https://YOUR-VERCEL-DOMAIN/submission/epfo-sugam-voice-demo-player.html
```

This page plays the captioned video and starts browser voiceover from a professional female-style voice when available.

## If The Form Requires A Direct Video File

Use:

```text
https://YOUR-VERCEL-DOMAIN/submission/epfo-sugam-hackathon-captioned-video.webm
```

Submission note:

```text
The demo video is fully captioned for accessibility. A narrated browser playback page is also provided.
```

## GitHub Push From VS Code Terminal

```powershell
cd C:\Users\kavya\Documents\Codex\2026-08-28\129-master-execution-prompt-build-test
git add .
git commit -m "Build EPFO Sugam hackathon prototype"
git branch -M main
git remote add origin https://github.com/kaz004/epfo-sugam.git
git push -u origin main
```

## Vercel

Import `https://github.com/kaz004/epfo-sugam` in Vercel.

Environment variables:

```text
NODE_ENV=production
AI_PROVIDER=mock
DEMO_OTP=123456
SESSION_SECRET=epfo-sugam-demo-change-this
ALLOWED_ORIGIN=https://YOUR-VERCEL-DOMAIN
```

## Submission Fields

Project name:

```text
EPFO Sugam
```

Consumer test login:

```text
Mock UAN: 100987654321
Demo OTP: 123456
```

Project summary:

```text
EPFO Sugam is a Codex-built, full-stack prototype that makes EPFO-style PF workflows easier for Indian citizens. Citizens often do not know which form to choose, why a claim is pending, or whether profile details and documents will cause rejection. This is harder on mobile devices, slow connections, and for users who prefer Hindi or Hinglish over formal English.

The prototype changes the journey from form-first to citizen-first. A worker logs in with fictional credentials, types or speaks what they need, and the assistant converts that request into a structured workflow. In the hero flow, the user says their name is wrong and they also want to withdraw PF. EPFO Sugam detects the profile issue first, compares mock PF and mock identity records, explains the mismatch, extracts fields from a mock document, lets the user review corrections, and prepares a simulated submission only after confirmation.

The app includes a backend, validation, authentication, authorization, repository-backed persistence, mock AI adapters, document checks, multiple profiles, Member IDs, claim-status explanation, grievance drafting, offline drafts, and idempotent sync. EPFO, Aadhaar, banking, employer approval, and real submission are clearly mocked.
```
