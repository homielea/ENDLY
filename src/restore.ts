import { CONTENT, type Content } from './content';
import { emptyState, type State } from './store';
import { T, UI_TEXT, LANGS } from './i18n';

/** A summary may be written in either language (or, from older versions, mixed). */
const BOTH: Content[] = LANGS.map((l) => CONTENT[l]);
const BOTH_UI = LANGS.map((l) => UI_TEXT[l]);
const PATH_COUNT = CONTENT.en.paths.length;
const any = <X>(pick: (c: Content) => readonly X[]): X[] => BOTH.flatMap(pick);
const anyUi = (pick: (u: (typeof BOTH_UI)[number]) => string): string[] => BOTH_UI.map(pick);
/** "Punto de partida: " / "Starting point: ": the text before the choice in the summary line. */
const START_PREFIXES = BOTH_UI.map((u) => u.careStartMeta('\u0000', '').split('\u0000')[0]);

/** Largest summary we will try to read (about 1 MB of text). */
export const MAX_RESTORE_CHARS = 1_000_000;

export type RestoreResult =
  | { ok: true; state: State; found: number }
  | { ok: false; error: string };

function unescapeMarkdown(text: string): string {
  return text.replace(/\\([\\`*_[\]<>#|~])/g, '$1');
}

type Target =
  | { kind: 'path'; pathIndex: number; stepIndex: number }
  | { kind: 'wishes' }
  | { kind: 'prep'; key: string }
  | { kind: 'care-talk' }
  | { kind: 'care-next' }
  | null;

/**
 * Read a summary produced by `toMarkdown()` back into notes. Only the written
 * content is restored (notes, skipped steps, wishes, preparation notes, and the
 * care flow's starting point, reflection and next step); the
 * place in each path starts fresh. Unknown headings and labels are ignored.
 */
export function parseSummary(markdown: string): RestoreResult {
  if (markdown.length > MAX_RESTORE_CHARS) {
    return { ok: false, error: T.tooLarge };
  }
  const lines = markdown.replace(/^﻿/, '').replace(/\r\n?/g, '\n').split('\n');
  const titles = anyUi((u) => `# ${u.summaryHeading}`);
  if (!lines.some((l) => titles.includes(l.trim()))) {
    return { ok: false, error: T.notSummary };
  }

  const state = emptyState();
  let section = -1; // index into PATHS, or 100 = wishes, 200 = preparation, 300 = care flow, -1 = unknown
  let target: Target = null;
  let found = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    const h2 = line.match(/^## (.+)$/);
    if (h2) {
      const title = h2[1].trim();
      let p = -1;
      for (const c of BOTH) if (p < 0) p = c.paths.findIndex((x) => x.title === title);
      section = p >= 0 ? p
        : anyUi((u) => u.nav.wishes).includes(title) ? 100
        : anyUi((u) => u.prepCardTitle).includes(title) ? 200
        : BOTH.some((c) => c.care.title === title) ? 300
        : -1;
      target = null;
      continue;
    }

    const h3 = line.match(/^### (.+)$/);
    if (h3) {
      const title = h3[1].trim();
      target = null;
      if (section >= 0 && section < PATH_COUNT) {
        const m = title.match(/^(?:Step|Paso) (\d+):/);
        const stepIndex = m ? Number(m[1]) - 1 : -1;
        if (stepIndex >= 0 && stepIndex < CONTENT.en.paths[section].steps.length) {
          target = { kind: 'path', pathIndex: section, stepIndex };
        }
      } else if (section === 100) {
        target = { kind: 'wishes' };
      } else if (section === 200) {
        const cat = any((c) => c.prepCategories).find((c) => c.label === title);
        if (cat) target = { kind: 'prep', key: cat.key };
      } else if (section === 300) {
        if (anyUi((u) => u.careConversation).includes(title)) target = { kind: 'care-talk' };
        else if (BOTH.some((c) => c.care.next.heading === title)) target = { kind: 'care-next' };
      }
      continue;
    }

    if (!target) continue;

    if (target.kind === 'path' && anyUi((u) => `${u.status.skipped}.`).some((x) => line.startsWith(x))) {
      const path = CONTENT.en.paths[target.pathIndex];
      state.paths[path.id].steps[path.steps[target.stepIndex].id].skipped = true;
      continue;
    }

    const prefix = START_PREFIXES.find((x) => line.startsWith(x));
    if (target.kind === 'care-talk' && prefix) {
      const start = any((c) => c.care.starts).find((s) => line.startsWith(`${prefix}${s.choice}.`));
      if (start) {
        state.care.start = start.id;
        state.care.stage = 'talk';
      }
      continue;
    }

    const label = line.match(/^\*\*(.+)\*\*$/);
    if (!label) continue;

    // Collect the quoted lines that follow the label.
    let j = i + 1;
    while (j < lines.length && lines[j].trim() === '') j++;
    const quoted: string[] = [];
    while (j < lines.length && lines[j].startsWith('>')) {
      quoted.push(unescapeMarkdown(lines[j].replace(/^> ?/, '')));
      j++;
    }
    if (quoted.length === 0) continue;
    i = j - 1;
    const text = quoted.join('\n').trim();
    if (!text) continue;

    const name = label[1];
    if (target.kind === 'path') {
      const field = any((c) => c.noteFields).find((f) => f.label === name);
      if (!field) continue;
      const path = CONTENT.en.paths[target.pathIndex];
      const notes = state.paths[path.id].steps[path.steps[target.stepIndex].id];
      notes[field.key] = text;
      notes.skipped = false;
      found++;
    } else if (target.kind === 'wishes') {
      const field = any((c) => c.wishFields).find((f) => f.label === name);
      if (!field) continue;
      state.wishes[field.key] = text;
      found++;
    } else if (target.kind === 'care-talk') {
      if (!BOTH.some((c) => c.care.reflectionLabel === name)) continue;
      state.care.reflection = text;
      found++;
    } else if (target.kind === 'care-next') {
      const care = state.care;
      if (BOTH.some((c) => c.care.next.actionLabel === name)) care.nextAction = text;
      else if (BOTH.some((c) => c.care.next.whoLabel === name)) care.nextWho = text;
      else if (BOTH.some((c) => c.care.next.whenLabel === name)) {
        const option = any((c) => c.care.revisit).find((o) => o.label === text);
        if (!option) continue;
        care.nextWhen = option.key;
      } else continue;
      found++;
    } else {
      const field = any((c) => c.prepFields).find((f) => f.label === name);
      if (!field) continue;
      state.prep[target.key as keyof State['prep']][field.key] = text;
      found++;
    }
  }

  if (found === 0) {
    return { ok: false, error: T.noNotes };
  }
  return { ok: true, state, found };
}
