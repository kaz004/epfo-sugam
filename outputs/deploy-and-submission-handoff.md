# EPFO Sugam Deploy And Submission Handoff

## What Is Ready

- Full-stack EPFO Sugam prototype
- Vercel deployment config
- GitHub-ready repository
- Captioned hackathon video
- Browser voiceover helper
- 250-word summary
- Mock login credentials

## Project Name

EPFO Sugam

## Mock Consumer Login

Mock UAN: `100987654321`

Demo OTP: `123456`

## Local Quality Gate

```bash
npm.cmd run quality
npm.cmd audit --omit=dev
```

Both passed locally.

## GitHub Upload

Create an empty GitHub repo named `epfo-sugam`, then run:

```bash
git remote add origin https://github.com/<your-username>/epfo-sugam.git
git branch -M main
git push -u origin main
```

## Vercel Deployment

Import the GitHub repo in Vercel, or run:

```bash
npm.cmd run deploy:vercel
```

Set Vercel environment variables:

```text
NODE_ENV=production
AI_PROVIDER=mock
DEMO_OTP=123456
SESSION_SECRET=<random-long-string>
ALLOWED_ORIGIN=https://<your-vercel-domain>
```

## Live Public Project Link

Use the Vercel production URL:

```text
https://<your-vercel-domain>/
```

## Two-Minute Project Video Link

Captioned video:

```text
https://<your-vercel-domain>/submission/epfo-sugam-hackathon-captioned-video.webm
```

Voice helper:

```text
https://<your-vercel-domain>/submission/epfo-sugam-voice-demo-player.html
```

## Voiceover Status

The captioned video is generated. Embedded professional female voice requires one of:

- `OPENAI_API_KEY` for OpenAI TTS, recommended voice: `nova` or `shimmer`
- Another TTS API key with a professional female voice
- Local Windows permission to let SAPI write audio plus an available encoder

Local Windows SAPI had `Microsoft Zira Desktop`, but audio export was blocked by `E_ACCESSDENIED`.

## Project Summary

EPFO Sugam is a Codex-built, full-stack prototype that makes EPFO-style PF workflows easier for Indian citizens. Citizens often do not know which form to choose, why a claim is pending, or whether profile details and documents will cause rejection. This is harder on mobile devices, slow connections, and for users who prefer Hindi or Hinglish over formal English.

The prototype changes the journey from form-first to citizen-first. A worker logs in with fictional credentials, types or speaks what they need, and the assistant converts that request into a structured workflow. In the hero flow, the user says their name is wrong and they also want to withdraw PF. EPFO Sugam detects the profile issue first, compares mock PF and mock identity records, explains the mismatch, extracts fields from a mock document, lets the user review corrections, and prepares a simulated submission only after confirmation.

The app includes a backend, validation, authentication, authorization, repository-backed persistence, mock AI adapters, document checks, multiple profiles, Member IDs, claim-status explanation, grievance drafting, offline drafts, and idempotent sync. EPFO, Aadhaar, banking, employer approval, and real submission are clearly mocked.

At scale, authorized official integrations could replace mock repositories while preserving human confirmation, auditability, and safe AI boundaries.
