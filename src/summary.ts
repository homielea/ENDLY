import { PATHS, NOTE_FIELDS, WISH_FIELDS, PREP_CATEGORIES, PREP_FIELDS, CARE_FLOW, getCareStart } from './content';
import { stepStatus, statusLabel, type State } from './store';
import { T } from './i18n';

export interface SummaryItem {
  label: string;
  text: string;
}

export interface SummaryBlock {
  heading: string;
  meta?: string;
  items: SummaryItem[];
}

export interface SummarySection {
  heading: string;
  note: string;
  blocks: SummaryBlock[];
}


/** One shared structure feeds both the on-screen summary and the Markdown export. */
export function buildSummary(state: State): SummarySection[] {
  const sections: SummarySection[] = [];

  for (const p of PATHS) {
    const progress = state.paths[p.id];
    sections.push({
      heading: p.title,
      note: T.guidedNote,
      blocks: p.steps.map((s, i) => {
        const notes = progress.steps[s.id];
        return {
          heading: T.stepHeading(i + 1, s.title),
          meta: T.stepMeta(statusLabel(stepStatus(notes)), s.question),
          items: NOTE_FIELDS.filter((f) => notes[f.key].trim() !== '').map((f) => ({
            label: f.label,
            text: notes[f.key],
          })),
        };
      }),
    });
  }

  const care = state.care;
  const start = care.start ? getCareStart(care.start) : null;
  const when = CARE_FLOW.revisit.find((o) => o.key === care.nextWhen);
  const nextItems = [
    { label: CARE_FLOW.next.actionLabel, text: care.nextAction },
    { label: CARE_FLOW.next.whoLabel, text: care.nextWho },
    { label: CARE_FLOW.next.whenLabel, text: when ? when.label : '' },
  ].filter((i) => i.text.trim() !== '');
  sections.push({
    heading: CARE_FLOW.title,
    note: T.careNote,
    blocks: [
      {
        heading: T.careConversation,
        meta: start ? T.careStartMeta(start.choice, start.question) : T.careNotStarted,
        items: care.reflection.trim() !== '' ? [{ label: CARE_FLOW.reflectionLabel, text: care.reflection }] : [],
      },
      {
        heading: CARE_FLOW.next.heading,
        meta: care.nextSkipped && nextItems.length === 0 ? T.careSkipped : undefined,
        items: nextItems,
      },
    ],
  });

  sections.push({
    heading: T.nav.wishes,
    note: T.wishesNote,
    blocks: [
      {
        heading: T.wishesBlock,
        items: WISH_FIELDS.filter((w) => state.wishes[w.key].trim() !== '').map((w) => ({
          label: w.label,
          text: state.wishes[w.key],
        })),
      },
    ],
  });

  sections.push({
    heading: T.prepCardTitle,
    note: T.prepNote,
    blocks: PREP_CATEGORIES.map((c) => ({
      heading: c.label,
      items: PREP_FIELDS.filter((f) => state.prep[c.key][f.key].trim() !== '').map((f) => ({
        label: f.label,
        text: state.prep[c.key][f.key],
      })),
    })),
  });

  return sections;
}

/** Backslash-escape characters that Markdown or embedded HTML would interpret. */
export function escapeMarkdown(text: string): string {
  return text.replace(/[\\`*_[\]<>#|~]/g, (c) => '\\' + c);
}

function quote(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .trim()
    .split('\n')
    .map((line) => (line.trim() === '' ? '>' : '> ' + escapeMarkdown(line)))
    .join('\n');
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString(T.locale, { day: 'numeric', month: 'long', year: 'numeric' });
}

export function toMarkdown(state: State, now: Date = new Date()): string {
  const out: string[] = [];
  out.push(`# ${T.summaryHeading}`, '');
  out.push(T.exported(formatDate(now)), '');
  out.push(`_${T.disclaimer}_`, '');
  for (const section of buildSummary(state)) {
    out.push(`## ${section.heading}`, '', section.note, '');
    for (const block of section.blocks) {
      out.push(`### ${block.heading}`, '');
      if (block.meta) out.push(escapeMarkdown(block.meta), '');
      if (block.items.length === 0) {
        out.push(`_${T.nothingWritten}_`, '');
        continue;
      }
      for (const item of block.items) {
        out.push(`**${item.label}**`, '', quote(item.text), '');
      }
    }
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

export function hasAnyContent(state: State): boolean {
  return buildSummary(state).some((s) => s.blocks.some((b) => b.items.length > 0));
}
