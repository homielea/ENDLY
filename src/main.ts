import './styles.css';
import { h } from './dom';
import {
  PATHS,
  NOTE_FIELDS,
  WISH_FIELDS,
  PREP_CATEGORIES,
  PREP_FIELDS,
  getPath,
  getCareStart,
  CARE_FLOW,
  type GuidedPath,
  type PathId,
} from './content';
import {
  STORAGE_KEY,
  clearState,
  emptyState,
  getBrowserStorage,
  loadState,
  saveState,
  stepHasNotes,
  stepStatus,
  statusLabel,
  resetPath,
  clearWishes,
  clearPrepCategory,
  pathHasNotes,
  resetCare,
  careHasNotes,
  careHasNextStep,
  type CareStage,
  type Route,
  type State,
} from './store';
import { buildSummary, hasAnyContent, toMarkdown, formatDate } from './summary';
import { T, lang, setLang, detectLang, type Lang } from './i18n';
import { parseSummary, MAX_RESTORE_CHARS } from './restore';
import type { PrepKey } from './content';

// ---------------------------------------------------------------------------
// State and persistence
// ---------------------------------------------------------------------------

const storage = getBrowserStorage();
const loaded = loadState(storage);
let state: State = loaded.state;
setLang(state.prefs.lang ?? detectLang(navigator.languages ?? [navigator.language]));
let storageProblem: 'unavailable' | 'corrupt' | null =
  loaded.status === 'unavailable' || loaded.status === 'corrupt' ? loaded.status : null;

/** True when Endly runs inside another page's frame, where print and downloads are blocked. */
const framed = (() => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
})();

type SaveStatus = 'idle' | 'saving' | 'saved' | 'failed';
let saveStatus: SaveStatus = state.updatedAt ? 'saved' : 'idle';
let lastSavedAt: Date | null = state.updatedAt ? new Date(state.updatedAt) : null;
let saveTimer: number | undefined;
let statusEl: HTMLElement | null = null;
let flash: string | null = null;

function timeLabel(d: Date): string {
  return d.toLocaleTimeString(T.locale, { hour: '2-digit', minute: '2-digit' });
}

function renderSaveStatus(): void {
  if (!statusEl) return;
  statusEl.dataset.state = saveStatus;
  switch (saveStatus) {
    case 'saving':
      statusEl.textContent = T.saving;
      break;
    case 'saved':
      statusEl.textContent = lastSavedAt ? T.savedAt(timeLabel(lastSavedAt)) : T.saved;
      break;
    case 'failed':
      statusEl.textContent = T.saveFailed;
      break;
    default:
      statusEl.textContent = T.saveIdle;
  }
}

function persist(): boolean {
  const ok = saveState(storage, state);
  return ok;
}

function saveNow(): void {
  window.clearTimeout(saveTimer);
  saveTimer = undefined;
  state.updatedAt = new Date().toISOString();
  if (persist()) {
    saveStatus = 'saved';
    lastSavedAt = new Date();
  } else {
    saveStatus = 'failed';
  }
  renderSaveStatus();
}

function scheduleSave(): void {
  saveStatus = 'saving';
  renderSaveStatus();
  window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(saveNow, 400);
}

function flushSave(): void {
  if (saveTimer !== undefined) saveNow();
}

window.addEventListener('pagehide', flushSave);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') flushSave();
});

// ---------------------------------------------------------------------------
// Routing: plain #name hashes, mirrored into saved state so reloads resume.
// ---------------------------------------------------------------------------

const HASH_FOR_VIEW: Record<Exclude<Route['view'], 'path'>, string> = {
  home: 'home',
  care: 'cuidados',
  wishes: 'wishes',
  preparation: 'preparation',
  summary: 'summary',
  data: 'your-data',
};

function routeToHash(route: Route): string {
  return route.view === 'path' && route.path ? route.path : HASH_FOR_VIEW[route.view as keyof typeof HASH_FOR_VIEW];
}

function hashToRoute(hash: string): Route | null {
  const name = hash.replace(/^#/, '');
  if (!name) return null;
  if (getPath(name)) return { view: 'path', path: name as PathId };
  for (const [view, h] of Object.entries(HASH_FOR_VIEW)) {
    if (h === name) return { view: view as Route['view'] };
  }
  return null;
}

function sameRoute(a: Route, b: Route): boolean {
  return a.view === b.view && a.path === b.path;
}

let rendered: Route | null = null;

function navigate(route: Route, message: string | null = null): void {
  flushSave();
  flash = message;
  if (route.view === 'path' && route.path) {
    const progress = state.paths[route.path];
    progress.started = true;
    progress.paused = false;
  }
  state.route = route;
  persistRoute();
  render(true);
  setHash(route);
}

/** Route and step position save quietly; they are not user notes. */
function persistRoute(): void {
  if (!persist() && storage) saveStatus = 'failed';
}

/** Render first, then update the hash; onHashChange ignores the echo. */
function setHash(route: Route): void {
  const target = '#' + routeToHash(route);
  if (location.hash === target) return;
  try {
    location.hash = target;
  } catch {
    /* some frames refuse hash changes; the saved route still restores on reload */
  }
}

window.addEventListener('hashchange', onHashChange);

function onHashChange(): void {
  const route = hashToRoute(location.hash) ?? { view: 'home' };
  if (rendered && sameRoute(route, rendered)) return;
  flushSave();
  flash = null;
  state.route = route;
  persistRoute();
  render(true);
}

// ---------------------------------------------------------------------------
// Shell
// ---------------------------------------------------------------------------

const app = document.getElementById('app')!;
const main = h('main', { id: 'main', tabindex: '-1' });
let textToggle: HTMLButtonElement;
let navLinks: HTMLAnchorElement[] = [];

const NAV: { key: keyof typeof T.nav; route: Route }[] = [
  { key: 'home', route: { view: 'home' } },
  { key: 'wishes', route: { view: 'wishes' } },
  { key: 'preparation', route: { view: 'preparation' } },
  { key: 'summary', route: { view: 'summary' } },
  { key: 'data', route: { view: 'data' } },
];

function applyTextSize(): void {
  const large = state.prefs.textSize === 'large';
  document.documentElement.classList.toggle('text-large', large);
  textToggle.setAttribute('aria-pressed', String(large));
}

/** Switch language. Notes are untouched: ids and keys are the same in both languages. */
function switchLang(next: Lang): void {
  flushSave();
  state.prefs.lang = next;
  setLang(next);
  persistRoute();
  buildShell();
  render(false);
  langButton()?.focus();
}

function langButton(): HTMLButtonElement | null {
  return app.querySelector<HTMLButtonElement>('.lang-toggle');
}

/** The page frame (banner, header, footer). Rebuilt when the language changes. */
function buildShell(): void {
  document.documentElement.lang = lang;
  /** Larger text scales every rem-based size on the page, and is remembered on this device. */
  textToggle = h('button', {
    type: 'button',
    class: 'text-toggle',
    onclick: () => {
      state.prefs.textSize = state.prefs.textSize === 'large' ? 'standard' : 'large';
      applyTextSize();
      persistRoute();
    },
  }, h('span', { class: 'text-toggle-mark', 'aria-hidden': 'true' }, 'A', h('span', {}, 'A')), T.largerText);

  const switchTo = T.langSwitch;
  const langToggle = h('button', {
    type: 'button',
    class: 'text-toggle lang-toggle',
    lang: switchTo.lang,
    'aria-label': switchTo.aria,
    onclick: () => switchLang(switchTo.lang),
  }, h('span', { class: 'lang-code', 'aria-hidden': 'true' }, switchTo.lang.toUpperCase()), switchTo.label);

  navLinks = NAV.map((item) =>
    h(
      'a',
      {
        href: '#' + routeToHash(item.route),
        class: 'nav-link',
        onclick: (e: MouseEvent) => {
          e.preventDefault();
          navigate(item.route);
        },
      },
      T.nav[item.key],
    ),
  );

  app.replaceChildren(
    h('a', { href: '#main', class: 'skip-link', onclick: (e: Event) => { e.preventDefault(); focusHeading(); } }, T.skip),
    h(
      'div',
      { class: 'prototype-banner', role: 'note' },
      h('div', { class: 'wrap' },
        h('strong', {}, T.bannerStrong),
        T.banner,
      ),
    ),
    h(
      'header',
      { class: 'site-header' },
      h(
        'div',
        { class: 'wrap header-inner' },
        h('a', {
          href: '#home',
          class: 'brand',
          onclick: (e: MouseEvent) => {
            e.preventDefault();
            navigate({ view: 'home' });
          },
        }, h('span', { class: 'brand-mark', 'aria-hidden': 'true' }), 'Endly'),
        h('nav', { 'aria-label': T.navAria }, h('ul', { class: 'nav-list' }, navLinks.map((a) => h('li', {}, a)))),
        h('div', { class: 'header-tools' }, langToggle, textToggle),
      ),
    ),
    main,
    h(
      'footer',
      { class: 'site-footer' },
      h('div', { class: 'wrap' },
        h('p', {}, T.footer),
        h('p', {}, T.footerNothingSent, h('a', {
          href: '#your-data',
          onclick: (e: MouseEvent) => { e.preventDefault(); navigate({ view: 'data' }); },
        }, T.footerLink)),
      ),
    ),
  );
}

buildShell();

function focusHeading(): void {
  const heading = main.querySelector<HTMLElement>('h1');
  (heading ?? main).focus({ preventScroll: false });
}

function updateNav(route: Route): void {
  NAV.forEach((item, i) => {
    const active = item.route.view === route.view || (item.route.view === 'home' && route.view === 'path');
    if (active) navLinks[i].setAttribute('aria-current', 'page');
    else navLinks[i].removeAttribute('aria-current');
  });
}

// ---------------------------------------------------------------------------
// Shared pieces
// ---------------------------------------------------------------------------

function saveStatusLine(): HTMLElement {
  statusEl = h('p', { class: 'save-status', role: 'status', 'aria-live': 'polite' });
  renderSaveStatus();
  return statusEl;
}

function storageWarning(): HTMLElement | null {
  if (storageProblem === 'unavailable') {
    return h('div', { class: 'notice notice-warn', role: 'alert' },
      h('p', {}, h('strong', {}, T.storageUnavailableStrong), T.storageUnavailable));
  }
  if (storageProblem === 'corrupt') {
    return h('div', { class: 'notice notice-warn', role: 'alert' },
      h('p', {}, h('strong', {}, T.storageCorruptStrong), T.storageCorrupt));
  }
  return null;
}

function flashNotice(): HTMLElement | null {
  if (!flash) return null;
  const text = flash;
  flash = null;
  return h('div', { class: 'notice', role: 'status' }, h('p', {}, text));
}

function textArea(opts: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  rows?: number;
  onInput: (value: string) => void;
}): HTMLElement {
  const hintId = opts.id + '-hint';
  const area = h('textarea', {
    id: opts.id,
    name: opts.id,
    rows: opts.rows ?? 4,
    'aria-describedby': opts.hint ? hintId : null,
    spellcheck: 'true',
  });
  area.value = opts.value;
  area.addEventListener('input', () => {
    opts.onInput(area.value);
    scheduleSave();
  });
  area.addEventListener('blur', flushSave);
  return h('div', { class: 'field' },
    h('label', { for: opts.id }, opts.label),
    opts.hint ? h('p', { class: 'hint', id: hintId }, opts.hint) : null,
    area,
  );
}

function button(label: string, onClick: () => void, cls = 'btn', extra: Record<string, unknown> = {}): HTMLButtonElement {
  return h('button', { type: 'button', class: cls, onclick: onClick, ...extra }, label);
}

/**
 * A quiet button that opens an in-page confirmation. Nothing is removed until
 * the person confirms; Cancel returns focus to the button.
 */
function clearControl(opts: {
  id: string;
  buttonLabel: string;
  title: string;
  body: string;
  confirmLabel: string;
  done: string;
  onConfirm: () => void;
}): HTMLElement {
  const box = h('div', { class: 'confirm', hidden: true, tabindex: '-1', id: `${opts.id}-confirm`, 'aria-labelledby': `${opts.id}-title` });
  const open = button(opts.buttonLabel, () => {
    box.hidden = false;
    open.hidden = true;
    box.focus();
  }, 'btn btn-quiet btn-small');
  box.append(
    h('h3', { id: `${opts.id}-title` }, opts.title),
    h('p', {}, opts.body),
    h('div', { class: 'controls controls-start' },
      button(opts.confirmLabel, () => {
        flushSave();
        opts.onConfirm();
        saveNow();
        flash = saveStatus === 'failed' ? `${opts.done} This browser did not save the change.` : opts.done;
        render(true);
      }, 'btn btn-danger'),
      button(T.cancel, () => {
        box.hidden = true;
        open.hidden = false;
        open.focus();
      }, 'btn'),
    ),
  );
  return h('div', { class: 'clear-control' }, open, box);
}

// ---------------------------------------------------------------------------
// Home
// ---------------------------------------------------------------------------

function pathCard(path: GuidedPath): HTMLElement {
  const progress = state.paths[path.id];
  const step = path.steps[progress.current];
  const withNotes = path.steps.filter((s) => stepHasNotes(progress.steps[s.id])).length;

  let where = T.notStartedYet;
  if (progress.paused) where = T.pausedAt(progress.current + 1, step.title);
  else if (progress.started) where = T.wasOn(progress.current + 1, step.title);

  const titleId = `card-${path.id}-title`;
  return h('article', { class: 'path-card', 'aria-labelledby': titleId, 'data-path': path.id },
    h('p', { class: 'eyebrow' }, path.forWhom),
    h('h2', { id: titleId }, path.title),
    h('p', {}, path.description),
    h('ol', { class: 'mini-steps', 'aria-label': T.stepsInPath },
      path.steps.map((s) => h('li', { 'data-status': stepStatus(progress.steps[s.id]) }, s.title))),
    h('p', { class: 'card-status' }, where, withNotes > 0 ? T.notesOn(withNotes, path.steps.length) : ''),
    h('button', { type: 'button', class: 'btn btn-primary', onclick: () => navigate({ view: 'path', path: path.id }) },
      progress.started ? T.resume : T.begin, h('span', { class: 'sr-only' }, ` ${path.title}`)),
  );
}

function renderHome(): HTMLElement[] {
  return [
    h('section', { class: 'hero' },
      h('h1', { tabindex: '-1' }, T.homeTitle),
      h('p', { class: 'lede' }, T.homeLede),
    ),
    flashNotice(),
    storageWarning(),
    h('section', { 'aria-labelledby': 'paths-heading', class: 'stack' },
      h('h2', { id: 'paths-heading', class: 'section-title' }, T.choosePath),
      h('div', { class: 'path-grid' }, PATHS.map(pathCard)),
    ),
    h('section', { 'aria-labelledby': 'care-heading', class: 'stack' },
      h('h2', { id: 'care-heading', class: 'section-title' }, T.careHeading),
      h('div', { class: 'link-grid' },
        linkCard(CARE_FLOW.title, state.care.start ? T.careCardResume : T.careCardNew, { view: 'care' }),
      ),
    ),
    h('section', { 'aria-labelledby': 'more-heading', class: 'stack' },
      h('h2', { id: 'more-heading', class: 'section-title' }, T.ownNotes),
      h('div', { class: 'link-grid' },
        linkCard(T.nav.wishes, T.wishesCard, { view: 'wishes' }),
        linkCard(T.prepCardTitle, T.prepCard, { view: 'preparation' }),
        linkCard(T.summaryCardTitle, T.summaryCard, { view: 'summary' }),
      ),
    ),
    h('aside', { class: 'gentle' },
      h('p', {}, T.gentle)),
  ].filter(Boolean) as HTMLElement[];
}

function linkCard(title: string, text: string, route: Route): HTMLElement {
  return h('a', {
    href: '#' + routeToHash(route),
    class: 'link-card',
    onclick: (e: MouseEvent) => { e.preventDefault(); navigate(route); },
  }, h('span', { class: 'link-card-title' }, title), h('span', { class: 'link-card-text' }, text));
}

// ---------------------------------------------------------------------------
// Conversation workspace
// ---------------------------------------------------------------------------

function renderPath(path: GuidedPath): HTMLElement[] {
  const progress = state.paths[path.id];
  const index = progress.current;
  const step = path.steps[index];
  const notes = progress.steps[step.id];
  const isLast = index === path.steps.length - 1;

  const goTo = (i: number) => {
    flushSave();
    progress.current = i;
    persistRoute();
    render(true);
  };

  const next = () => {
    if (stepHasNotes(notes)) notes.skipped = false;
    if (isLast) {
      flushSave();
      persistRoute();
      navigate({ view: 'home' }, T.endSettled(path.title));
      return;
    }
    goTo(index + 1);
  };

  const skip = () => {
    if (!stepHasNotes(notes)) notes.skipped = true;
    saveNow();
    if (isLast) {
      navigate({ view: 'home' }, T.endSkipped(path.title));
      return;
    }
    goTo(index + 1);
  };

  const pause = () => {
    flushSave();
    flash = T.paused;
    state.route = { view: 'home' };
    progress.paused = true;
    persistRoute();
    render(true);
    setHash(state.route);
  };

  const stepper = h('nav', { 'aria-label': T.pathSteps(path.title), class: 'stepper' },
    h('ol', {}, path.steps.map((s, i) => {
      const st = stepStatus(progress.steps[s.id]);
      return h('li', {},
        h('button', {
          type: 'button',
          class: 'stepper-btn',
          'aria-current': i === index ? 'step' : null,
          'data-status': st,
          onclick: () => goTo(i),
        },
        h('span', { class: 'stepper-num', 'aria-hidden': 'true' }, String(i + 1)),
        h('span', { class: 'stepper-text' },
          h('span', { class: 'stepper-title' }, s.title),
          h('span', { class: 'stepper-status' }, statusLabel(st))),
        ));
    })),
  );

  const fields = NOTE_FIELDS.map((f) =>
    textArea({
      id: `${path.id}-${step.id}-${f.key}`,
      label: f.label,
      hint: f.hint,
      value: notes[f.key],
      rows: f.key === 'reflection' ? 6 : 3,
      onInput: (v) => { notes[f.key] = v; },
    }),
  );

  return [
    h('p', { class: 'back-link' }, h('a', {
      href: '#home',
      onclick: (e: MouseEvent) => { e.preventDefault(); navigate({ view: 'home' }); },
    }, T.allPaths)),
    h('p', { class: 'eyebrow' }, path.title),
    stepper,
    flashNotice(),
    storageWarning(),
    h('article', { class: 'workspace', 'aria-labelledby': 'step-title' },
      h('p', { class: 'step-count' }, T.stepOf(index + 1, path.steps.length)),
      h('h1', { id: 'step-title', tabindex: '-1' }, step.title),
      notes.skipped && !stepHasNotes(notes)
        ? h('p', { class: 'chip' }, T.skippedEarlier)
        : null,
      h('div', { class: 'question-block' },
        h('h2', { class: 'question-label' }, T.theQuestion),
        h('p', { class: 'question' }, step.question),
      ),
      h('div', { class: 'starter' },
        h('h2', { class: 'starter-label' }, T.wayToBegin),
        h('p', { class: 'starter-text' }, step.starter),
      ),
      h('details', { class: 'consider' },
        h('summary', {}, T.alsoThink),
        h('ul', {}, step.consider.map((c) => h('li', {}, c))),
      ),
      step.note ? h('p', { class: 'caution' }, step.note) : null,
      h('form', { class: 'notes', onsubmit: (e: Event) => e.preventDefault(), 'aria-label': T.notesForStep },
        fields,
        saveStatusLine(),
      ),
      h('div', { class: 'controls' },
        button(T.back, () => goTo(index - 1), 'btn', { disabled: index === 0 ? true : null }),
        button(T.skipForNow, skip, 'btn'),
        button(isLast ? T.finishForNow : T.nextStep, next, 'btn btn-primary'),
      ),
      h('div', { class: 'pause-row' },
        button(T.pause, pause, 'btn btn-quiet'),
      ),
      h('p', { class: 'fine' }, T.pathFine),
    ),
    pathHasNotes(state, path.id) || progress.current > 0
      ? clearControl({
          id: `reset-${path.id}`,
          buttonLabel: T.resetPath.button,
          title: T.resetPath.title(path.title),
          body: T.resetPath.body,
          confirmLabel: T.resetPath.confirm,
          done: T.resetPath.done(path.title),
          onConfirm: () => {
            resetPath(state, path.id);
            state.paths[path.id].started = true;
          },
        })
      : null,
  ].filter(Boolean) as HTMLElement[];
}

// ---------------------------------------------------------------------------
// Spanish care-wishes flow: two starting points, one question, an optional
// next step, and a large-print card that never contains private notes.
// ---------------------------------------------------------------------------

/** Where "Volver" on the card goes. Not saved: after a reload it returns to the question. */
let cardReturn: CareStage = 'talk';

function careTextInput(opts: { id: string; label: string; hint: string; value: string; onInput: (v: string) => void }): HTMLElement {
  const input = h('input', { type: 'text', id: opts.id, name: opts.id, 'aria-describedby': `${opts.id}-hint`, autocomplete: 'off' });
  input.value = opts.value;
  input.addEventListener('input', () => {
    opts.onInput(input.value);
    scheduleSave();
  });
  input.addEventListener('blur', flushSave);
  return h('div', { class: 'field' },
    h('label', { for: opts.id }, opts.label),
    h('p', { class: 'hint', id: `${opts.id}-hint` }, opts.hint),
    input,
  );
}

function renderCare(): HTMLElement[] {
  const care = state.care;
  const go = (stage: CareStage) => {
    flushSave();
    if (stage === 'card') cardReturn = care.stage === 'card' ? 'talk' : care.stage;
    care.stage = stage;
    persistRoute();
    render(true);
  };

  const header = (title: string, step: string | null) => [
    h('p', { class: 'back-link no-print' }, h('a', {
      href: '#home',
      onclick: (e: MouseEvent) => { e.preventDefault(); navigate({ view: 'home' }); },
    }, T.careHome)),
    h('p', { class: 'eyebrow no-print' }, CARE_FLOW.title),
    step ? h('p', { class: 'step-count no-print' }, step) : null,
    h('h1', { tabindex: '-1', class: 'no-print' }, title),
  ];

  const start = care.start ? getCareStart(care.start) : null;

  if (!start || care.stage === 'start') {
    return [
      ...header(T.careStartTitle, null),
      h('p', { class: 'lede' }, CARE_FLOW.intro),
      h('p', { class: 'caution' }, T.careCaution),
      flashNotice(),
      storageWarning(),
      h('div', { class: 'care-choices', role: 'group', 'aria-label': T.careStartsAria },
        CARE_FLOW.starts.map((s) =>
          h('button', {
            type: 'button',
            class: 'care-choice',
            'data-start': s.id,
            'aria-pressed': care.start === s.id ? 'true' : 'false',
            onclick: () => {
              care.start = s.id;
              saveNow();
              go('talk');
            },
          },
          h('span', { class: 'care-choice-title' }, s.choice),
          h('span', { class: 'care-choice-text' }, s.forWhom)),
        ),
      ),
      careHasNotes(care) ? careReset() : null,
    ].filter(Boolean) as HTMLElement[];
  }

  if (care.stage === 'card') {
    return [
      ...header(T.careCardTitle, null),
      h('p', { class: 'lede no-print' }, T.careCardLede),
      framed
        ? h('p', { class: 'hint no-print' }, T.careCardNoPrint)
        : null,
      h('article', { class: 'care-card', 'aria-label': T.careCardAria },
        h('p', { class: 'care-card-label' }, T.careCardOpening),
        h('p', { class: 'care-card-opening' }, T.quote(start.opening)),
        h('p', { class: 'care-card-label' }, T.careCardQuestion),
        h('p', { class: 'care-card-question' }, start.question),
        h('ul', { class: 'care-card-reminders' }, CARE_FLOW.cardReminders.map((r) => h('li', {}, r))),
      ),
      h('div', { class: 'controls controls-start no-print' },
        framed ? null : button(T.printCard, () => window.print(), 'btn btn-primary'),
        button(T.back, () => go(cardReturn), 'btn'),
      ),
    ].filter(Boolean) as HTMLElement[];
  }

  const cardButton = button(T.viewCard, () => go('card'), 'btn btn-quiet');

  if (care.stage === 'talk') {
    return [
      ...header(start.choice, T.careStep1),
      flashNotice(),
      storageWarning(),
      h('article', { class: 'workspace' },
        h('div', { class: 'starter' },
          h('h2', { class: 'starter-label' }, T.wayToBegin),
          h('p', { class: 'starter-text' }, start.opening),
        ),
        h('div', { class: 'question-block' },
          h('h2', { class: 'question-label' }, T.theQuestion),
          h('p', { class: 'question' }, start.question),
        ),
        h('details', { class: 'consider' },
          h('summary', {}, T.alsoThink),
          h('ul', {}, start.consider.map((c) => h('li', {}, c))),
        ),
        h('form', { class: 'notes', onsubmit: (e: Event) => e.preventDefault(), 'aria-label': T.careNotesAria },
          textArea({
            id: 'care-reflection',
            label: CARE_FLOW.reflectionLabel,
            hint: CARE_FLOW.reflectionHint,
            value: care.reflection,
            rows: 5,
            onInput: (v) => { care.reflection = v; },
          }),
          saveStatusLine(),
        ),
        h('div', { class: 'controls' },
          button(T.changeStart, () => go('start'), 'btn'),
          button(T.continue, () => go('next'), 'btn btn-primary'),
        ),
        h('div', { class: 'pause-row' }, cardButton),
        h('p', { class: 'fine' }, T.careTalkFine),
      ),
    ].filter(Boolean) as HTMLElement[];
  }

  if (care.stage === 'next') {
    const select = h('select', { id: 'care-when', name: 'care-when' },
      h('option', { value: '' }, T.notChosen),
      CARE_FLOW.revisit.map((o) => h('option', { value: o.key }, o.label)),
    );
    select.value = care.nextWhen;
    select.addEventListener('change', () => {
      care.nextWhen = select.value as typeof care.nextWhen;
      saveNow();
    });
    return [
      ...header(CARE_FLOW.next.heading, T.careStep2),
      h('p', { class: 'lede' }, T.careNextLede),
      flashNotice(),
      storageWarning(),
      h('form', { class: 'notes', onsubmit: (e: Event) => e.preventDefault(), 'aria-label': CARE_FLOW.next.heading },
        careTextInput({ id: 'care-next-action', label: CARE_FLOW.next.actionLabel, hint: CARE_FLOW.next.actionHint, value: care.nextAction, onInput: (v) => { care.nextAction = v; } }),
        careTextInput({ id: 'care-next-who', label: CARE_FLOW.next.whoLabel, hint: CARE_FLOW.next.whoHint, value: care.nextWho, onInput: (v) => { care.nextWho = v; } }),
        h('div', { class: 'field' },
          h('label', { for: 'care-when' }, CARE_FLOW.next.whenLabel),
          h('p', { class: 'hint' }, T.careWhenHint),
          select,
        ),
        saveStatusLine(),
      ),
      h('div', { class: 'controls' },
        button(T.back, () => go('talk'), 'btn'),
        button(T.skipThisStep, () => {
          care.nextSkipped = !careHasNextStep(care);
          saveNow();
          go('done');
        }, 'btn'),
        button(T.saveFinish, () => {
          care.nextSkipped = false;
          saveNow();
          go('done');
        }, 'btn btn-primary'),
      ),
      h('p', { class: 'fine' }, T.careNextFine),
    ].filter(Boolean) as HTMLElement[];
  }

  // done
  const when = CARE_FLOW.revisit.find((o) => o.key === care.nextWhen);
  const hasNext = careHasNextStep(care);
  return [
    ...header(T.enoughTitle, null),
    flashNotice(),
    storageWarning(),
    h('p', { class: 'lede' }, T.enoughLede),
    hasNext
      ? h('section', { class: 'care-next-summary', 'aria-labelledby': 'care-next-heading' },
          h('h2', { id: 'care-next-heading' }, CARE_FLOW.next.heading),
          h('dl', {},
            care.nextAction.trim() ? [h('dt', {}, CARE_FLOW.next.actionLabel), h('dd', {}, care.nextAction)] : null,
            care.nextWho.trim() ? [h('dt', {}, CARE_FLOW.next.whoLabel), h('dd', {}, care.nextWho)] : null,
            when ? [h('dt', {}, CARE_FLOW.next.whenLabel), h('dd', {}, when.label)] : null,
          ),
          h('p', { class: 'hint' }, T.careNextSaved),
        )
      : h('p', { class: 'chip' }, T.noNextStep),
    h('div', { class: 'controls controls-start' },
      button(T.viewCard, () => go('card'), 'btn btn-primary'),
      button(hasNext ? T.changeNext : T.addNext, () => go('next'), 'btn'),
      button(T.backToQuestion, () => go('talk'), 'btn'),
    ),
    careReset(),
  ].filter(Boolean) as HTMLElement[];
}

function careReset(): HTMLElement {
  return clearControl({
    id: 'reset-care',
    buttonLabel: T.careReset.button,
    title: T.careReset.title(CARE_FLOW.title),
    body: T.careReset.body,
    confirmLabel: T.careReset.confirm,
    done: T.careReset.done,
    onConfirm: () => resetCare(state),
  });
}

// ---------------------------------------------------------------------------
// Wishes
// ---------------------------------------------------------------------------

function renderWishes(): HTMLElement[] {
  return [
    h('h1', { tabindex: '-1' }, T.nav.wishes),
    h('p', { class: 'lede' }, T.wishesLede),
    h('p', { class: 'caution' }, T.wishesCaution),
    flashNotice(),
    storageWarning(),
    h('form', { class: 'notes', onsubmit: (e: Event) => e.preventDefault(), 'aria-label': T.nav.wishes },
      WISH_FIELDS.map((w) =>
        textArea({
          id: `wish-${w.key}`,
          label: w.label,
          hint: w.hint,
          value: state.wishes[w.key],
          rows: 5,
          onInput: (v) => { state.wishes[w.key] = v; },
        }),
      ),
      saveStatusLine(),
    ),
    clearControl({
      id: 'clear-wishes',
      buttonLabel: T.clearWishes.button,
      title: T.clearWishes.title,
      body: T.clearWishes.body,
      confirmLabel: T.clearWishes.confirm,
      done: T.clearWishes.done,
      onConfirm: () => clearWishes(state),
    }),
  ].filter(Boolean) as HTMLElement[];
}

// ---------------------------------------------------------------------------
// Preparation notes
// ---------------------------------------------------------------------------

function renderPreparation(): HTMLElement[] {
  return [
    h('h1', { tabindex: '-1' }, T.prepCardTitle),
    h('p', { class: 'lede' }, T.prepLede),
    h('div', { class: 'notice notice-label', role: 'note' },
      h('p', {}, h('strong', {}, T.prepNoticeStrong), T.prepNotice)),
    flashNotice(),
    storageWarning(),
    h('form', { class: 'prep', onsubmit: (e: Event) => e.preventDefault(), 'aria-label': T.prepCardTitle },
      PREP_CATEGORIES.map((c) =>
        h('fieldset', { class: 'prep-group' },
          h('legend', {}, c.label),
          h('p', { class: 'hint' }, c.hint),
          PREP_FIELDS.map((f) =>
            textArea({
              id: `prep-${c.key}-${f.key}`,
              label: f.label,
              value: state.prep[c.key][f.key],
              rows: 2,
              onInput: (v) => { state.prep[c.key][f.key] = v; },
            }),
          ),
          clearControl({
            id: `clear-prep-${c.key}`,
            buttonLabel: T.clearPrep.button(c.label),
            title: T.clearPrep.title(c.label),
            body: T.clearPrep.body,
            confirmLabel: T.clearPrep.confirm,
            done: T.clearPrep.done(c.label),
            onConfirm: () => clearPrepCategory(state, c.key as PrepKey),
          }),
        ),
      ),
      saveStatusLine(),
    ),
  ].filter(Boolean) as HTMLElement[];
}

// ---------------------------------------------------------------------------
// Summary and export
// ---------------------------------------------------------------------------

function renderSummary(): HTMLElement[] {
  flushSave();
  const markdown = toMarkdown(state);
  const copyStatus = h('p', { class: 'save-status', role: 'status', 'aria-live': 'polite' });
  const mdArea = h('textarea', { id: 'summary-markdown', readonly: true, rows: 12, class: 'mono', 'aria-label': T.summaryMdAria });
  mdArea.value = markdown;
  const mdDetails = h('details', { class: 'md-details' }, h('summary', {}, T.showMd), mdArea);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      copyStatus.textContent = T.copied;
    } catch {
      mdDetails.open = true;
      mdArea.focus();
      mdArea.select();
      copyStatus.textContent = T.copyBlocked;
    }
  };

  const download = () => {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: `${T.downloadName}-${new Date().toISOString().slice(0, 10)}.md` });
    document.body.append(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    copyStatus.textContent = T.downloaded;
  };

  const actions = h('div', { class: 'controls controls-start no-print' },
    button(T.copySummary, () => void copy(), 'btn btn-primary'),
    framed ? null : button(T.downloadMd, download, 'btn'),
    framed ? null : button(T.printSummary, () => window.print(), 'btn'),
  );

  const sections = buildSummary(state);
  const doc = h('article', { class: 'summary-doc', 'aria-label': T.printableAria },
    h('h2', { class: 'summary-title' }, T.summaryHeading),
    h('p', { class: 'fine' }, `${T.prepared(formatDate(new Date()))} ${T.disclaimer}`),
    sections.map((section) =>
      h('section', { class: 'summary-section' },
        h('h3', {}, section.heading),
        h('p', { class: 'hint' }, section.note),
        section.blocks.map((block) =>
          h('div', { class: 'summary-block' },
            h('h4', {}, block.heading),
            block.meta ? h('p', { class: 'hint' }, block.meta) : null,
            block.items.length === 0
              ? h('p', { class: 'empty' }, T.nothingWritten)
              : h('dl', {}, block.items.flatMap((item) => [h('dt', {}, item.label), h('dd', {}, item.text)])),
          ),
        ),
      ),
    ),
  );

  return [
    h('h1', { tabindex: '-1', class: 'no-print' }, T.summaryCardTitle),
    h('p', { class: 'lede no-print' }, T.summaryLede),
    hasAnyContent(state) ? null : h('div', { class: 'notice no-print' }, h('p', {}, T.summaryEmpty)),
    framed
      ? h('p', { class: 'hint no-print' }, T.summaryFramed)
      : null,
    actions,
    copyStatus,
    h('div', { class: 'no-print' }, mdDetails),
    doc,
  ].filter(Boolean) as HTMLElement[];
}

// ---------------------------------------------------------------------------
// Your data
// ---------------------------------------------------------------------------

function restoreSection(): HTMLElement {
  const message = h('div', { role: 'status', 'aria-live': 'polite' });
  const pasteArea = h('textarea', { id: 'restore-text', rows: 6, 'aria-describedby': 'restore-text-hint', spellcheck: 'false' });
  const fileInput = h('input', { type: 'file', id: 'restore-file', accept: '.md,.markdown,.txt,text/markdown,text/plain', class: 'file-input' });
  const confirmBox = h('div', { class: 'confirm confirm-calm', hidden: true, tabindex: '-1', id: 'restore-confirm', 'aria-labelledby': 'restore-confirm-title' });
  let pending: ReturnType<typeof parseSummary> | null = null;

  const showMessage = (text: string, warn = false) => {
    message.replaceChildren(h('div', { class: warn ? 'notice notice-warn' : 'notice' }, h('p', {}, text)));
  };

  const check = (text: string) => {
    confirmBox.hidden = true;
    pending = parseSummary(text);
    if (!pending.ok) {
      showMessage(pending.error, true);
      return;
    }
    message.replaceChildren();
    const replacing = hasAnyContent(state);
    confirmBox.replaceChildren(
      h('h3', { id: 'restore-confirm-title' }, T.foundNotes(pending.found)),
      h('p', {}, replacing ? T.restoreReplace : T.restoreFresh),
      h('div', { class: 'controls controls-start' },
        button(T.restoreButton, restore, 'btn btn-primary'),
        button(T.cancel, () => {
          confirmBox.hidden = true;
          pending = null;
          checkButton.focus();
        }, 'btn'),
      ),
    );
    confirmBox.hidden = false;
    confirmBox.focus();
  };

  const restore = () => {
    if (!pending || !pending.ok) return;
    const found = pending.found;
    const restored = pending.state;
    restored.route = { view: 'data' };
    restored.prefs = { ...state.prefs };
    state = restored;
    pending = null;
    saveNow();
    confirmBox.hidden = true;
    pasteArea.value = '';
    fileInput.value = '';
    showMessage(saveStatus === 'failed' ? T.restoredNotSaved(found) : T.restored(found), saveStatus === 'failed');
    checkButton.focus();
  };

  const checkButton = button(T.checkSummary, () => {
    if (!pasteArea.value.trim()) {
      showMessage(T.pasteFirst, true);
      pasteArea.focus();
      return;
    }
    check(pasteArea.value);
  }, 'btn');

  fileInput.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (file.size > MAX_RESTORE_CHARS * 4) {
      showMessage(T.tooLarge, true);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => check(String(reader.result ?? ''));
    reader.onerror = () => showMessage(T.fileReadError, true);
    reader.readAsText(file);
  });

  return h('section', { class: 'stack prose', 'aria-labelledby': 'restore-heading' },
    h('h2', { id: 'restore-heading' }, T.restoreHeading),
    h('p', {}, T.restoreIntro),
    h('div', { class: 'field' },
      h('label', { for: 'restore-file' }, T.chooseFile),
      fileInput,
    ),
    h('div', { class: 'field' },
      h('label', { for: 'restore-text' }, T.pasteLabel),
      h('p', { class: 'hint', id: 'restore-text-hint' }, T.pasteHint),
      pasteArea,
    ),
    h('div', { class: 'controls controls-start' }, checkButton),
    confirmBox,
    message,
  );
}

function renderData(): HTMLElement[] {
  const result = h('div', { role: 'status', 'aria-live': 'polite' });
  const confirmBox = h('div', { class: 'confirm', hidden: true, id: 'delete-confirm', tabindex: '-1', 'aria-labelledby': 'confirm-title' });
  const startDelete = button(T.deleteAll, () => {
    confirmBox.hidden = false;
    startDelete.hidden = true;
    confirmBox.focus();
  }, 'btn btn-danger');

  confirmBox.append(
    h('h3', { id: 'confirm-title' }, T.deleteTitle),
    h('p', {}, T.deleteBody),
    h('div', { class: 'controls controls-start' },
      button(T.deleteYes, () => {
        window.clearTimeout(saveTimer);
        saveTimer = undefined;
        const ok = clearState(storage);
        const keepPrefs = { ...state.prefs };
        state = emptyState();
        state.route = { view: 'data' };
        state.prefs = keepPrefs;
        saveStatus = 'idle';
        lastSavedAt = null;
        if (ok || !storage) storageProblem = storage ? null : storageProblem;
        confirmBox.hidden = true;
        startDelete.hidden = false;
        result.replaceChildren(h('div', { class: 'notice' }, h('p', {},
          ok ? T.deleted : T.deleteNoStorage)));
        startDelete.focus();
      }, 'btn btn-danger'),
      button(T.keepNotes, () => {
        confirmBox.hidden = true;
        startDelete.hidden = false;
        startDelete.focus();
      }, 'btn'),
    ),
  );

  const where = storage ? T.whereStored(STORAGE_KEY) : T.noStorage;

  return [
    h('h1', { tabindex: '-1' }, T.dataTitle),
    h('section', { class: 'stack prose' },
      h('h2', {}, T.whereHeading),
      h('p', {}, where),
      h('ul', {}, T.whereList.map((t) => h('li', {}, t)), h('li', {}, T.languageNote)),
    ),
    h('section', { class: 'stack prose' },
      h('h2', {}, T.whatHeading),
      h('ul', {}, T.whatList.map((t) => h('li', {}, t))),
    ),
    restoreSection(),
    h('section', { class: 'stack prose' },
      h('h2', {}, T.deleteHeading),
      h('p', {}, T.deleteIntro),
      startDelete,
      confirmBox,
      result,
    ),
  ];
}

// ---------------------------------------------------------------------------
// Render
// ---------------------------------------------------------------------------

function render(moveFocus: boolean): void {
  statusEl = null;
  const route = state.route;
  let children: HTMLElement[];
  let title = 'Endly';
  switch (route.view) {
    case 'path': {
      const path = route.path ? getPath(route.path) : undefined;
      if (!path) {
        state.route = { view: 'home' };
        return render(moveFocus);
      }
      children = renderPath(path);
      title = `${path.title} · Endly`;
      break;
    }
    case 'care':
      children = renderCare();
      title = `${CARE_FLOW.title} · Endly`;
      break;
    case 'wishes':
      children = renderWishes();
      title = `${T.nav.wishes} · Endly`;
      break;
    case 'preparation':
      children = renderPreparation();
      title = `${T.prepCardTitle} · Endly`;
      break;
    case 'summary':
      children = renderSummary();
      title = `${T.titleSummary} · Endly`;
      break;
    case 'data':
      children = renderData();
      title = `${T.titleData} · Endly`;
      break;
    default:
      children = renderHome();
  }
  applyTextSize();
  main.dataset.view = route.view;
  main.replaceChildren(h('div', { class: 'wrap view' }, children));
  document.title = title;
  updateNav(route);
  rendered = { ...route };
  if (moveFocus) {
    window.scrollTo({ top: 0 });
    focusHeading();
  }
}

// Initial route: an explicit #name wins, otherwise resume where the person left off.
const fromHash = hashToRoute(location.hash);
if (fromHash) {
  state.route = fromHash;
}
render(false);
if (!fromHash && state.route.view !== 'home') setHash(state.route);
