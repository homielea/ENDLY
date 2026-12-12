import { describe, it, expect, afterEach } from 'vitest';
import { CONTENT, PATHS, CARE_FLOW } from '../src/content';
import { UI_TEXT, setLang, detectLang, lang, T } from '../src/i18n';
import { emptyState, normalize } from '../src/store';
import { toMarkdown } from '../src/summary';
import { parseSummary } from '../src/restore';

/** Same keys, nested, with the same kind of value (string, function, array, object). */
function shape(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(shape);
  if (typeof v === 'function') return 'fn';
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]));
  return typeof v;
}

const ids = (c: (typeof CONTENT)['en']) => ({
  paths: c.paths.map((p) => [p.id, p.steps.map((s) => [s.id, s.consider.length, !!s.note])]),
  notes: c.noteFields.map((f) => f.key),
  wishes: c.wishFields.map((f) => f.key),
  prepCats: c.prepCategories.map((f) => f.key),
  prepFields: c.prepFields.map((f) => f.key),
  care: [c.care.starts.map((s) => [s.id, s.consider.length]), c.care.revisit.map((r) => r.key), c.care.cardReminders.length],
});

describe('English and Spanish', () => {
  afterEach(() => setLang('en'));

  it('have the same paths, steps, fields and keys', () => {
    expect(ids(CONTENT.es)).toEqual(ids(CONTENT.en));
    expect(shape(UI_TEXT.es)).toEqual(shape(UI_TEXT.en));
  });

  it('have no empty or untranslated text', () => {
    const texts = (c: (typeof CONTENT)['en']): string[] => [
      ...c.paths.flatMap((p) => [p.title, p.forWhom, p.description, ...p.steps.flatMap((s) => [s.title, s.question, s.starter, ...s.consider, s.note ?? ''])]),
      ...c.noteFields.flatMap((f) => [f.label, f.hint]),
      ...c.wishFields.flatMap((f) => [f.label, f.hint]),
      ...c.prepCategories.flatMap((f) => [f.label, f.hint]),
      ...c.prepFields.map((f) => f.label),
    ];
    const en = texts(CONTENT.en);
    const es = texts(CONTENT.es);
    es.forEach((t, i) => {
      if (en[i] === '') return;
      expect(t.trim()).not.toBe('');
      expect(t).not.toBe(en[i]);
    });
    // Spanish questions open with ¿ wherever they ask something.
    for (const p of CONTENT.es.paths) for (const s of p.steps) expect(s.question).toMatch(/¿.*\?/);
  });

  it('switches every live binding at once', () => {
    setLang('es');
    expect(lang).toBe('es');
    expect(PATHS[0].title).toBe('Conversaciones en familia');
    expect(CARE_FLOW.title).toBe('Hablar de los cuidados');
    expect(T.nav.home).toBe('Inicio');
    setLang('en');
    expect(PATHS[0].title).toBe('Family conversations');
    expect(CARE_FLOW.title).toBe('Talking about care');
  });

  it('detects Spanish from the browser and remembers a choice', () => {
    expect(detectLang(['es-ES', 'en'])).toBe('es');
    expect(detectLang(['gl-ES', 'es'])).toBe('es');
    expect(detectLang(['en-GB'])).toBe('en');
    expect(detectLang(['de-DE'])).toBe('en');
    expect(detectLang(undefined)).toBe('en');
    expect(emptyState().prefs.lang).toBeNull();
    expect(normalize({ prefs: { lang: 'es' } }).prefs.lang).toBe('es');
    expect(normalize({ prefs: { lang: 'fr' } }).prefs.lang).toBeNull();
  });

  it('exports a Spanish summary', () => {
    setLang('es');
    const s = emptyState();
    s.paths.family.steps.values.reflection = 'A mamá le importa su huerto.';
    s.paths.succession.steps.fairness.skipped = true;
    s.prep.advisers.contact = 'Notaría de ejemplo';
    const md = toMarkdown(s, new Date('2026-11-08T12:00:00Z'));
    expect(md).toContain('# Resumen de Endly');
    expect(md).toContain('Exportado el 8 de noviembre de 2026.');
    expect(md).toContain('No son un testamento');
    expect(md).toMatch(/## Conversaciones en familia[\s\S]*### Paso 2: Explorar los valores[\s\S]*\*\*Mis propias reflexiones\*\*\n\n> A mamá le importa su huerto\./);
    expect(md).toMatch(/### Paso 3: Explorar qué es justo\n\nOmitido por ahora\./);
    expect(md).toMatch(/### Asesores clave\n\n\*\*Quién lo sabe o puede ayudar\*\*\n\n> Notaría de ejemplo/);
    expect(md).not.toMatch(/Step \d|Question:|My wishes/);
  });

  it('restores a summary written in either language, whatever language is on screen', () => {
    const s = emptyState();
    s.paths.family.steps.prepare.reflection = 'Uno';
    s.paths.legacy.steps.remembrance.agreed = 'Dos';
    s.paths.succession.steps.roles.skipped = true;
    s.wishes.people = 'Sam';
    s.prep.will.location = 'Carpeta azul';
    s.care.start = 'other';
    s.care.reflection = 'Tres';
    s.care.nextWhen = 'weeks';
    const content = (x: ReturnType<typeof emptyState>) => ({ paths: x.paths, wishes: x.wishes, prep: x.prep, care: { ...x.care, stage: 'talk' } });
    for (const written of ['en', 'es'] as const) {
      setLang(written);
      const md = toMarkdown(s);
      for (const onScreen of ['en', 'es'] as const) {
        setLang(onScreen);
        const r = parseSummary(md);
        expect(r.ok, `${written} → ${onScreen}`).toBe(true);
        if (!r.ok) continue;
        expect(r.found).toBe(6);
        expect(content(r.state)).toEqual(content(s));
      }
    }
  });

  it('still restores summaries from the earlier version (English, with a Spanish care section)', () => {
    const old = [
      '# Endly summary', '', '## Family conversations', '', '### Step 1: Prepare the conversation', '', 'Has notes. Question: x', '',
      '**My own reflections**', '', '> Sample', '', '## Hablar de los cuidados', '', '### Conversación', '',
      'Punto de partida: Quiero hablar de mis deseos. Pregunta: x', '', '**Mis propias reflexiones**', '', '> Ejemplo', '',
      '### Un posible siguiente paso', '', '**Cuándo volver a mirarlo**', '', '> En unos meses', '',
    ].join('\n');
    const r = parseSummary(old);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.found).toBe(3);
    expect(r.state.paths.family.steps.prepare.reflection).toBe('Sample');
    expect(r.state.care).toMatchObject({ start: 'self', reflection: 'Ejemplo', nextWhen: 'months' });
  });

  it('gives restore errors in the language on screen', () => {
    setLang('es');
    const r = parseSummary('Querido diario…');
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/no parece un resumen de Endly/);
  });
});
