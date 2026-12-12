# Tasks

Priority order. Each task has an observable acceptance check. `[x]` = done and verified by
`npm run check` (see BUILD_LOG.md).

## P0: first release
- [x] **Dashboard with three paths.** Home shows Family conversations, Life/legacy/goodbyes,
      Family-business succession, each with 4 steps and Begin/Resume. *(e2e: dashboard)*
- [x] **Conversation workspace.** One main question + "A way to begin" starter; three distinct
      note fields; Back/Next/Skip/Pause/Resume; step list with "Has notes / Skipped for now /
      Not started". *(e2e: each path)*
- [x] **Autosave with visible status.** "Saving…" then "Saved on this device at HH:MM";
      clear warning if storage is blocked. *(e2e: blocked storage)*
- [x] **Restore path and step after reload.** *(e2e: reload mid-path, reload after pause)*
- [x] **No implied agreement.** Finish wording and footnote say moving on decides nothing.
- [x] **Wishes area** with 5 sections, editable across reloads. *(e2e: wishes)*
- [x] **Preparation notes** (will, care directives, property/accounts/insurance, advisers,
      business succession) labelled as notes only, no uploads, no vault claims. *(e2e)*
- [x] **Export.** Markdown with the real saved text and correct labels; Copy everywhere,
      Download + Print when not framed; print stylesheet. *(unit + e2e)*
- [x] **Safe rendering** of user text in app and export. *(unit + e2e XSS payload)*
- [x] **Delete local data** with in-page confirmation and cancel; other sites' keys untouched. *(e2e)*
- [x] **Explain storage** on "Your data" page.
- [x] **Mobile + keyboard.** No sideways scroll at phone width; targets ≥44px; skip link;
      focus moves to page heading on navigation. *(e2e)*
- [x] **Production build** to a single self-contained HTML file.
- [x] **Protected deployment.** Private claude.ai Artifact (see HANDOFF.md for URL).
- [x] **Push source to GitHub.** Pushed to `homielea/ENDLY`, which is public by Lea's decision
      (brief originally asked for private). See HANDOFF.md.

## P1: next
- [x] **Whole app in Spanish, with a language switch.** Every page, prepared question, field,
      button, message, page title, summary export and restore exists in English and Spanish (Spain,
      informal "tú"). Header button switches language; the choice is saved in `prefs.lang`; first visit
      follows the browser (Spanish if it prefers Spanish). Notes are shared across languages (same ids
      and keys). Restore reads summaries in either language and summaries from earlier versions. The
      care flow (`#cuidados`) now also exists in English ("Talking about care"). *(unit: parity of
      keys, no untranslated text, Spanish export, cross-language restore; e2e: switch and back,
      Spanish browser opens in Spanish, every page checked for leftover English, phone header.)*
      Not yet: a native-speaker read-through of the Spanish wording.
- [ ] Verify the deployed Artifact on a real phone (Lea), including that notes persist after
      closing and reopening the page. *2026-12-05: Lea reports a general smoke check ("the key
      features I tried worked"). Which checks were run was not specified, so persistence after
      closing, larger text, and clearing one section stay unconfirmed.*
- [x] **Spanish care-wishes flow (`#cuidados`).** Merged (PR #1, `ecb3b1f`) and deployed as Artifact version 4 on 2026-12-05. Two starting points
      ("Quiero hablar de mis deseos" / "Quiero iniciar una conversación con alguien"), each with its
      own opening line and question; optional next step (qué / quién / cuándo volver a mirarlo) that
      can be skipped; large-print card with prepared text only, printable when not framed; state in
      `endly.v1` only; in summary and restore. *(unit + e2e: both entry points, skip, reload, card on
      a phone, print preview on a phone, framed)*
- [x] **Clear one part at a time.** "Start this path over…" per path, "Clear all my wishes…",
      and "Clear “<section>”…" per preparation category. Each confirms in the page, has Cancel, and
      leaves everything else untouched. *(unit + e2e)*
- [x] **Restore from a summary** (move notes to another device or browser). Paste or choose the
      exported Markdown on "Your data"; shows how many notes it found; asks before replacing; rejects
      non-summaries. Place in each path is not restored. *(unit round-trip + e2e paste, file, framed)*
- [x] **Larger text** button in the header (125%), remembered on this device, kept through
      restore; no sideways scroll on a phone with it on. *(unit + e2e)*
- [ ] Usability session with 2–3 people from each primary audience; revise question wording.

## P2: later (needs a product decision first)
- [ ] Accounts and sync across devices (would change the privacy story; decide before building).
- [ ] Shared family space (multi-user; explicitly out of scope for the first release).
