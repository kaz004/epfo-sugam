# EPFO Sugam Hackathon Submission Fields

## Project name

EPFO Sugam

## Live public project link

Pending Vercel deployment credentials.

After deploy, use:

```text
https://<your-vercel-deployment-domain>/
```

## Consumer test login credentials

Mock UAN: `100987654321`

Demo OTP: `123456`

## Two-minute project video link

Pending Vercel deployment credentials.

After deploy, use either:

```text
https://<your-vercel-deployment-domain>/submission/epfo-sugam-hackathon-captioned-video.webm
```

or the browser-voice helper:

```text
https://<your-vercel-deployment-domain>/submission/epfo-sugam-voice-demo-player.html
```

If `npm.cmd run video:tts` is run with an OpenAI API key, also upload or link:

```text
https://<your-vercel-deployment-domain>/submission/epfo-sugam-narrated-demo.html
```

## Project summary

EPFO Sugam is a Codex-built, full-stack prototype that makes EPFO-style PF workflows easier for Indian citizens. Citizens often do not know which form to choose, why a claim is pending, or whether profile details and documents will cause rejection. This is harder on mobile devices, slow connections, and for users who prefer Hindi or Hinglish over formal English.

The prototype changes the journey from form-first to citizen-first. A worker logs in with fictional credentials, types or speaks what they need, and the assistant converts that request into a structured workflow. In the hero flow, the user says their name is wrong and they also want to withdraw PF. EPFO Sugam detects the profile issue first, compares mock PF and mock identity records, explains the mismatch, extracts fields from a mock document, lets the user review corrections, and prepares a simulated submission only after confirmation.

The app includes a backend, validation, authentication, authorization, repository-backed persistence, mock AI adapters, document checks, multiple profiles, Member IDs, claim-status explanation, grievance drafting, offline drafts, and idempotent sync. EPFO, Aadhaar, banking, employer approval, and real submission are clearly mocked.

At scale, authorized official integrations could replace mock repositories while preserving human confirmation, auditability, and safe AI boundaries.
