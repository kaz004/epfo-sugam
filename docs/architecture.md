# EPFO Sugam Architecture

```text
Citizen
  ↓
Mobile/Web PWA
  ↓
API Layer
  ↓
Controllers / Route Handlers
  ↓
Services / Workflow Engine
  ├── AI Intent Service
  ├── Document Intelligence
  ├── Business Rules
  ├── Mock EPFO Repository
  └── Offline Sync
  ↓
JSON Persistence
```

## Trust Boundaries

The browser is untrusted. It can store local drafts for demo resilience, but the backend validates every request, authenticates sessions, authorizes profile access, and enforces idempotency for sync.

## AI Boundaries

AI providers produce structured advisory results only. The application validates AI output and requires human confirmation before preparing any mock submission. OpenAI keys, when configured, remain server-side.

## Mock Government Boundary

EPFO, Aadhaar/identity, employer, claim submission, banking, and grievance systems are simulated with fictional records. Repository interfaces make those adapters replaceable later by authorized official integrations.

## Failure Handling

Malformed requests receive safe error objects. Poor document images are rejected before extraction. AI outage falls back to controlled errors or mock mode. Offline drafts are preserved in the browser outbox and synchronized with idempotency keys.

## Persistence

The prototype uses `work/data/epfo-sugam-db.json` as a lightweight database with seed data and reset scripts. Business rules do not depend on the storage format, keeping a later PostgreSQL migration straightforward.
