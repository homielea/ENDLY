import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { emptyState, normalize, resetCare, careHasNextStep } from '../src/store';
import { toMarkdown, hasAnyContent } from '../src/summary';
import { parseSummary } from '../src/restore';
import { CARE_FLOW } from '../src/content';
import { setLang } from '../src/i18n';

describe('Spanish care-wishes flow', () => {
  beforeEach(() => setLang('es'));
  afterEach(() => setLang('en'));

  it('offers exactly two starting points, each with an opening line and a question', () => {
    expect(CARE_FLOW.starts.map((s) => s.choice)).toEqual([
      'Quiero hablar de mis deseos',
      'Quiero iniciar una conversación con alguien',
    ]);
    for (const s of CARE_FLOW.starts) {
      expect(s.opening.length).toBeGreaterThan(20);
      expect(s.question).toMatch(/¿.*\?$/);
    }
    expect(CARE_FLOW.starts[0].opening).not.toBe(CARE_FLOW.starts[1].opening);
  });

  it('normalizes saved care data defensively', () => {
    const s = normalize({
      care: { start: 'other', stage: 'next', reflection: 'Ejemplo', nextAction: 7, nextWho: 'Lucía', nextWhen: 'tomorrow!', nextSkipped: 'yes' },
    });
    expect(s.care).toEqual({ start: 'other', stage: 'next', reflection: 'Ejemplo', nextAction: '', nextWho: 'Lucía', nextWhen: '', nextSkipped: false });
    // A stage without a starting point falls back to the start.
    expect(normalize({ care: { start: 'nobody', stage: 'done' } }).care.stage).toBe('start');
    expect(normalize({ route: { view: 'care' } }).route.view).toBe('care');
    expect(normalize({}).care.start).toBeNull();
  });

  it('exports the starting point, reflection and next step, without implying agreement', () => {
    const s = emptyState();
    expect(hasAnyContent(s)).toBe(false);
    s.care.start = 'self';
    s.care.reflection = 'Ejemplo ficticio: seguir yendo al huerto.';
    s.care.nextAction = 'Tomar un café con la tía Carmen';
    s.care.nextWho = 'Yo';
    s.care.nextWhen = 'months';
    const md = toMarkdown(s);
    expect(md).toContain('## Hablar de los cuidados');
    expect(md).toContain('no significa que la familia esté de acuerdo');
    expect(md).toContain('Punto de partida: Quiero hablar de mis deseos.');
    expect(md).toMatch(/\*\*Mis propias reflexiones\*\*\n\n> Ejemplo ficticio: seguir yendo al huerto\./);
    expect(md).toMatch(/\*\*Cuándo volver a mirarlo\*\*\n\n> En unos meses/);
    expect(hasAnyContent(s)).toBe(true);
  });

  it('shows a skipped next step as skipped, not as a plan', () => {
    const s = emptyState();
    s.care.start = 'other';
    s.care.nextSkipped = true;
    expect(careHasNextStep(s.care)).toBe(false);
    expect(toMarkdown(s)).toMatch(/### Un posible siguiente paso\n\nOmitido por ahora\./);
  });

  it('round-trips through restore', () => {
    const s = emptyState();
    s.care.start = 'other';
    s.care.reflection = 'Línea uno\n\n*no* es <b>html</b>';
    s.care.nextAction = 'Preguntar a Lucía (ficticia)';
    s.care.nextWho = 'Yo';
    s.care.nextWhen = 'whenReady';
    s.wishes.mattersMost = 'Sample: the garden';
    const r = parseSummary(toMarkdown(s));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.found).toBe(5);
    expect(r.state.care).toEqual({ ...s.care, stage: 'talk' });
  });

  it('resetCare clears only the care flow', () => {
    const s = emptyState();
    s.care.start = 'self';
    s.care.reflection = 'x';
    s.wishes.mattersMost = 'keep me';
    resetCare(s);
    expect(s.care.start).toBeNull();
    expect(s.care.reflection).toBe('');
    expect(s.wishes.mattersMost).toBe('keep me');
  });
});
