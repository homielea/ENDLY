# Handoff

_Updated after each increment. Distinguishes deployed, pushed, and local-only work._

## Current state (2026-12-12)
- **Full Spanish version + language switch** on branch `claude/endly-full-spanish` (PR open, not merged).
  `npm run check`: 30 unit, 29 browser, all pass. Deployed to the same Artifact as version 5 (`1797099297-15f3`) from that
  branch, so `main` is behind the live app until the PR is merged.
- Open: a native Spanish speaker should read the Spanish wording once.

## Earlier state
- App: first release + restore + clear one part + larger text + Spanish care-wishes flow (`#cuidados`).
  `npm run check` on `main` `ecb3b1f`: 22 unit, 25 browser, all pass.
- Deployed: private claude.ai Artifact, **version 4** (`1796491165-0f63`, published 2026-12-05), built from
  `main` `ecb3b1f` (merge of PR #1): https://claude.ai/artifact/WvuT22XgnbTdBBGRufTacX
  (owner-only; sharing is controlled from the page's Share menu). Verified: the published file's sha256
  equals the server's standard document shell plus `dist/artifact.html`, byte for byte.
- Pushed: `main` on https://github.com/homielea/ENDLY. The GitHub default branch is still the old
  `claude/blissful-ritchie-2adold` until switched in Settings → General → Default branch.
- User smoke check, 2026-12-05 (before version 4): Lea opened the deployed Artifact (version 3); the key
  features she tried worked. The individual checks were not specified, so the phone checklist items stay pending.
  The Spanish flow has not yet been tried on a real phone.
- Evidence for the Spanish flow: `docs/evidence/2026-12-05-cuidados/`.
- Local-only: nothing (dist/ and node_modules/ are build outputs and are gitignored).

## Repository visibility (decision on record)
`homielea/ENDLY` is a **public** repository. The original brief asked for private source;
on 2026-11-08 Lea chose to push to the public repo anyway. The code has no secrets and no
personal data. To make it private later: GitHub → homielea/ENDLY → Settings → General →
Danger Zone → Change visibility → Private. The deployed app is unaffected by repo visibility.

## How to resume
1. `npm install && npm run check` (needs Playwright + Chromium for the e2e step).
2. Read TASKS.md and continue from the first unchecked item.
3. To redeploy: `npm run build`, then publish `dist/artifact.html` to the same Artifact URL.
