// End-to-end checks against the production build (dist/index.html).
// Run: npm run build && npm run e2e
import { createRequire } from 'node:module';
// Playwright is resolved globally (preinstalled in the dev container) or from node_modules.
const { chromium, devices } = createRequire(import.meta.url)('playwright');
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const PORT = 4173;
const BASE = `http://localhost:${PORT}/`;
const KEY = 'endly.v1';

const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });
const stopServer = () => { try { server.kill('SIGTERM'); } catch {} };
process.on('exit', stopServer);
await new Promise((resolve, reject) => {
  const t = setTimeout(() => reject(new Error('preview server did not start')), 15000);
  server.stdout.on('data', (d) => { if (String(d).includes(String(PORT))) { clearTimeout(t); resolve(); } });
  server.on('exit', (c) => reject(new Error('preview exited ' + c)));
});

const browser = await chromium.launch();
let passed = 0;
const failures = [];

async function test(name, fn, contextOptions = {}) {
  const context = await browser.newContext({ acceptDownloads: true, ...contextOptions });
  // Fonts come from Google; block them so tests don't depend on the network.
  await context.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  try {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await fn(page, context);
    assert.deepEqual(errors, [], 'page errors');
    passed++;
    console.log('  ✓', name);
  } catch (e) {
    failures.push(name);
    console.log('  ✗', name, '\n    ', e.message.split('\n').slice(0, 6).join('\n     '));
  } finally {
    await context.close();
  }
}

const saved = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) || 'null'), KEY);
const waitSaved = (page) => page.getByRole('status').filter({ hasText: /Saved on this device|Guardado en este dispositivo/ }).first().waitFor();
const heading = (page) => page.locator('main h1').innerText();

console.log('Endly e2e');

await test('dashboard shows three paths, prototype label, no pressure devices', async (page) => {
  assert.equal(await heading(page), 'Hard conversations, gently prepared');
  for (const t of ['Family conversations', 'Life, legacy, and goodbyes', 'Family-business succession']) {
    await page.getByRole('heading', { name: t, level: 2 }).waitFor();
  }
  assert.match(await page.locator('.prototype-banner').innerText(), /Prototype.*sample information/);
  const text = (await page.locator('body').innerText()).toLowerCase();
  for (const bad of ['streak', 'countdown', 'days left', 'hurry']) assert.ok(!text.includes(bad), bad);
});

for (const [id, title, steps] of [
  ['family', 'Family conversations', ['Prepare the conversation', 'Explore values', 'Discuss difficult feelings', 'Record next steps']],
  ['legacy', 'Life, legacy, and goodbyes', ['Explore what matters in life', 'Discuss support and care questions', 'Record funeral and remembrance wishes', 'Write personal legacy notes']],
  ['succession', 'Family-business succession', ['Hear each generation', 'Distinguish family, management, and ownership roles', 'Explore fairness', 'Plan a gradual handover']],
]) {
  await test(`${title}: next, back, skip, pause, resume, reload`, async (page) => {
    await page.getByRole('button', { name: `Begin ${title}` }).click();
    assert.equal(await heading(page), steps[0]);
    assert.equal(new URL(page.url()).hash, '#' + id);
    await page.locator('.question').waitFor();
    await page.locator('.starter-text').waitFor();

    // Three distinct note types.
    await page.getByLabel('My own reflections').fill(`Sample reflection for ${id}`);
    await page.getByLabel('What we agreed together').fill(`Sample agreement for ${id}`);
    await page.getByLabel('Still open, to revisit').fill(`Sample open question for ${id}`);
    await waitSaved(page);

    await page.getByRole('button', { name: 'Back', exact: true }).isDisabled().then((d) => assert.ok(d, 'Back disabled on step 1'));
    await page.getByRole('button', { name: 'Next step', exact: true }).click();
    assert.equal(await heading(page), steps[1]);
    await page.getByRole('button', { name: 'Skip for now' }).click();
    assert.equal(await heading(page), steps[2]);
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    assert.equal(await heading(page), steps[1]);
    await page.getByText('You skipped this step earlier').waitFor();
    assert.match(await page.locator('.stepper-btn').nth(1).innerText(), /Skipped for now/);
    assert.match(await page.locator('.stepper-btn').nth(0).innerText(), /Has notes/);

    // Reload keeps path and step.
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.equal(await heading(page), steps[1]);

    // Pause returns home and shows where it paused.
    await page.getByRole('button', { name: 'Pause and come back later' }).click();
    assert.equal(await heading(page), 'Hard conversations, gently prepared');
    await page.getByText('Paused. Your notes are saved').waitFor();
    const card = page.locator(`[data-path="${id}"]`);
    assert.match(await card.innerText(), new RegExp(`Paused at step 2: ${steps[1]}`));

    // Survives reload, then resume.
    await page.reload({ waitUntil: 'domcontentloaded' });
    assert.match(await page.locator(`[data-path="${id}"]`).innerText(), /Paused at step 2/);
    await page.getByRole('button', { name: `Resume ${title}` }).click();
    assert.equal(await heading(page), steps[1]);
    await page.locator('.stepper-btn').nth(0).click();
    assert.equal(await page.getByLabel('My own reflections').inputValue(), `Sample reflection for ${id}`);
    assert.equal(await page.getByLabel('What we agreed together').inputValue(), `Sample agreement for ${id}`);

    // Finish wording never claims agreement.
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: /^(Next step|Skip for now)$/ }).first().click();
    assert.equal(await heading(page), steps[3]);
    await page.getByText('It does not mean anything is decided').waitFor();
    await page.getByRole('button', { name: 'Finish for now' }).click();
    await page.getByText('Nothing has to be settled').waitFor();

    const s = await saved(page);
    assert.equal(s.paths[id].steps[Object.keys(s.paths[id].steps)[0]].unresolved, `Sample open question for ${id}`);
  });
}

await test('wishes stay editable across reloads', async (page) => {
  await page.getByRole('link', { name: 'My wishes' }).first().click();
  assert.equal(await heading(page), 'My wishes');
  const labels = ['What matters most to me', 'People I want involved', 'Funeral and remembrance preferences', 'Notes for people I love', 'Questions to revisit'];
  for (const l of labels) await page.getByLabel(l).fill(`Sample: ${l}`);
  await waitSaved(page);
  await page.reload({ waitUntil: 'domcontentloaded' });
  assert.equal(await heading(page), 'My wishes');
  for (const l of labels) assert.equal(await page.getByLabel(l).inputValue(), `Sample: ${l}`);
  await page.getByLabel('People I want involved').fill('Changed my mind: just Sam');
  await waitSaved(page);
  await page.reload({ waitUntil: 'domcontentloaded' });
  assert.equal(await page.getByLabel('People I want involved').inputValue(), 'Changed my mind: just Sam');
});

await test('preparation notes are labelled and persist', async (page) => {
  await page.goto(BASE + '#preparation', { waitUntil: 'domcontentloaded' });
  assert.equal(await heading(page), 'Preparation notes');
  assert.match(await page.locator('.notice-label').innerText(), /preparation notes only.*not a secure vault/i);
  const body = (await page.locator('main').innerText()).toLowerCase();
  assert.ok(!body.includes('encrypted'), 'no vault/encryption claims');
  assert.equal(await page.locator('input[type=file]').count(), 0, 'no uploads');
  for (const legend of ['Will', 'Care and health directives', 'Property, accounts, and insurance', 'Key advisers', 'Business succession']) {
    await page.locator('legend', { hasText: legend }).waitFor();
  }
  await page.locator('#prep-will-location').fill('Sample: blue folder in the study');
  await page.locator('#prep-business-contact').fill('Sample: family accountant');
  await waitSaved(page);
  await page.reload({ waitUntil: 'domcontentloaded' });
  assert.equal(await page.locator('#prep-will-location').inputValue(), 'Sample: blue folder in the study');
  assert.equal(await page.locator('#prep-business-contact').inputValue(), 'Sample: family accountant');
});

await test('user text renders safely everywhere', async (page) => {
  const payload = '<img src=x onerror="window.__xss=1"><script>window.__xss=2</script>**bold**';
  await page.goto(BASE + '#wishes', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('Notes for people I love').fill(payload);
  await page.goto(BASE + '#family', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('My own reflections').fill(payload);
  await waitSaved(page);
  await page.goto(BASE + '#summary', { waitUntil: 'domcontentloaded' });
  await page.reload({ waitUntil: 'domcontentloaded' });
  assert.equal(await page.evaluate(() => window.__xss), undefined);
  assert.equal(await page.locator('.summary-doc img, .summary-doc script').count(), 0);
  assert.ok((await page.locator('.summary-doc').innerText()).includes(payload));
});

await test('summary export contains saved text with correct labels', async (page) => {
  await page.goto(BASE + '#legacy', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('My own reflections').fill('Sample: my garden and my choir');
  await page.goto(BASE + '#wishes', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('Funeral and remembrance preferences').fill('Sample: a quiet service by the lake');
  await page.goto(BASE + '#preparation', { waitUntil: 'domcontentloaded' });
  await page.locator('#prep-advisers-contact').fill('Sample: Dr. Example');
  await waitSaved(page);
  await page.getByRole('link', { name: 'Summary' }).first().click();
  assert.equal(await heading(page), 'Summary and export');
  const md = await page.locator('#summary-markdown').inputValue();
  assert.match(md, /## Life, legacy, and goodbyes[\s\S]*### Step 1: Explore what matters in life[\s\S]*\*\*My own reflections\*\*\n\n> Sample: my garden and my choir/);
  assert.match(md, /\*\*Funeral and remembrance preferences\*\*\n\n> Sample: a quiet service by the lake/);
  assert.match(md, /### Key advisers\n\n\*\*Who knows about it or can help\*\*\n\n> Sample: Dr\. Example/);
  const dl = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download as Markdown' }).click();
  const file = await dl;
  assert.match(file.suggestedFilename(), /^endly-summary-\d{4}-\d{2}-\d{2}\.md$/);
  const content = readFileSync(await file.path(), 'utf8');
  assert.equal(content, md);
  await page.getByRole('button', { name: 'Print summary' }).waitFor();
  await page.emulateMedia({ media: 'print' });
  assert.equal(await page.locator('.site-header').isVisible(), false);
  assert.equal(await page.locator('.summary-doc').isVisible(), true);
});

await test('copy falls back to selectable text when clipboard is blocked', async (page) => {
  await page.goto(BASE + '#summary', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('blocked')); });
  await page.getByRole('button', { name: 'Copy summary' }).click();
  await page.getByText('Copying was blocked here').waitFor();
  assert.equal(await page.locator('#summary-markdown').isVisible(), true);
});

await test('delete asks for confirmation, can cancel, then clears local data', async (page) => {
  await page.goto(BASE + '#wishes', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('What matters most to me').fill('Sample: to delete');
  await waitSaved(page);
  await page.evaluate(() => localStorage.setItem('unrelated-app', 'keep'));
  await page.getByRole('link', { name: 'Your data' }).first().click();
  assert.match(await page.locator('main').innerText(), /stored only in this web browser/);
  assert.equal(await page.locator('#delete-confirm').isVisible(), false, 'confirmation hidden until asked');
  await page.getByRole('button', { name: /Delete all Endly notes/ }).click();
  await page.getByRole('button', { name: 'Cancel, keep my notes' }).click();
  assert.notEqual(await saved(page), null, 'cancel keeps data');
  await page.getByRole('button', { name: /Delete all Endly notes/ }).click();
  await page.getByRole('button', { name: 'Yes, delete everything' }).click();
  await page.getByText('All Endly notes were deleted from this browser.').waitFor();
  assert.equal(await saved(page), null);
  assert.equal(await page.evaluate(() => localStorage.getItem('unrelated-app')), 'keep');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.goto(BASE + '#wishes', { waitUntil: 'domcontentloaded' });
  assert.equal(await page.getByLabel('What matters most to me').inputValue(), '');
});

await test('restore: export, delete, then paste back every note', async (page) => {
  await page.goto(BASE + '#succession', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('My own reflections').fill('Sample: *Dad* built this <shop>\n\n> in 1987');
  await page.getByRole('button', { name: 'Skip for now' }).click();
  await page.getByLabel('What we agreed together').fill('Sample: meet monthly');
  await page.goto(BASE + '#wishes', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('Notes for people I love').fill('Sample: thank you, all of you');
  await page.goto(BASE + '#preparation', { waitUntil: 'domcontentloaded' });
  await page.locator('#prep-will-location').fill('Sample: blue folder');
  await waitSaved(page);
  await page.goto(BASE + '#summary', { waitUntil: 'domcontentloaded' });
  const md = await page.locator('#summary-markdown').inputValue();

  await page.goto(BASE + '#your-data', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Delete all Endly notes/ }).click();
  await page.getByRole('button', { name: 'Yes, delete everything' }).click();
  assert.equal(await saved(page), null);

  await page.getByLabel('Or paste the summary text').fill(md);
  await page.getByRole('button', { name: 'Check this summary' }).click();
  await page.getByRole('heading', { name: 'Found 4 notes in this summary' }).waitFor();
  await page.getByRole('button', { name: 'Restore these notes' }).click();
  await page.getByText('Restored 4 notes.').waitFor();

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.goto(BASE + '#succession', { waitUntil: 'domcontentloaded' });
  assert.equal(await heading(page), 'Hear each generation', 'place in path starts fresh');
  assert.equal(await page.getByLabel('My own reflections').inputValue(), 'Sample: *Dad* built this <shop>\n\n> in 1987');
  await page.locator('.stepper-btn').nth(1).click();
  assert.equal(await page.getByLabel('What we agreed together').inputValue(), 'Sample: meet monthly');
  await page.goto(BASE + '#wishes', { waitUntil: 'domcontentloaded' });
  assert.equal(await page.getByLabel('Notes for people I love').inputValue(), 'Sample: thank you, all of you');
  await page.goto(BASE + '#preparation', { waitUntil: 'domcontentloaded' });
  assert.equal(await page.locator('#prep-will-location').inputValue(), 'Sample: blue folder');
});

await test('restore: file upload, replace warning, cancel, and bad input', async (page) => {
  await page.goto(BASE + '#wishes', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('People I want involved').fill('Sample: current note');
  await waitSaved(page);
  await page.goto(BASE + '#your-data', { waitUntil: 'domcontentloaded' });

  await page.getByRole('button', { name: 'Check this summary' }).click();
  await page.getByText('Paste a summary into the box first').waitFor();
  await page.getByLabel('Or paste the summary text').fill('Shopping list: milk, eggs');
  await page.getByRole('button', { name: 'Check this summary' }).click();
  await page.getByText('does not look like an Endly summary').waitFor();

  const file = '# Endly summary\n\n## My wishes\n\n### Wishes\n\n**People I want involved**\n\n> Sample: from file\n';
  await page.locator('#restore-file').setInputFiles({ name: 'endly-summary.md', mimeType: 'text/markdown', buffer: Buffer.from(file) });
  await page.getByRole('heading', { name: 'Found 1 note in this summary' }).waitFor();
  await page.getByText('Restoring replaces the notes currently saved').waitFor();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  assert.equal((await saved(page)).wishes.people, 'Sample: current note', 'cancel keeps current notes');

  await page.locator('#restore-file').setInputFiles({ name: 'again.md', mimeType: 'text/markdown', buffer: Buffer.from(file) });
  await page.getByRole('button', { name: 'Restore these notes' }).click();
  await page.getByText('Restored 1 note.').waitFor();
  assert.equal((await saved(page)).wishes.people, 'Sample: from file');
});

await test('clear one part at a time, each with confirmation', async (page) => {
  await page.goto(BASE + '#family', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('My own reflections').fill('Sample: family note');
  await page.getByRole('button', { name: 'Next step', exact: true }).click();
  await page.goto(BASE + '#legacy', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('My own reflections').fill('Sample: legacy note');
  await page.goto(BASE + '#wishes', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('People I want involved').fill('Sample: Sam');
  await page.goto(BASE + '#preparation', { waitUntil: 'domcontentloaded' });
  await page.locator('#prep-will-location').fill('Sample: blue folder');
  await page.locator('#prep-advisers-contact').fill('Sample: notary');
  await waitSaved(page);

  // Preparation: one category only, cancel first.
  await page.getByRole('button', { name: 'Clear “Will”…' }).click();
  await page.getByRole('button', { name: 'Cancel', exact: true }).click();
  assert.equal(await page.locator('#prep-will-location').inputValue(), 'Sample: blue folder');
  await page.getByRole('button', { name: 'Clear “Will”…' }).click();
  await page.getByRole('button', { name: 'Yes, clear this section' }).click();
  await page.getByText('The “Will” notes have been cleared.').waitFor();
  assert.equal(await page.locator('#prep-will-location').inputValue(), '');
  assert.equal(await page.locator('#prep-advisers-contact').inputValue(), 'Sample: notary');

  // Wishes.
  await page.goto(BASE + '#wishes', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Clear all my wishes…' }).click();
  await page.getByRole('button', { name: 'Yes, clear my wishes' }).click();
  await page.getByText('Your wishes have been cleared.').waitFor();
  assert.equal(await page.getByLabel('People I want involved').inputValue(), '');

  // One path.
  await page.goto(BASE + '#family', { waitUntil: 'domcontentloaded' });
  assert.equal(await heading(page), 'Explore values');
  await page.getByRole('button', { name: 'Start this path over…' }).click();
  await page.getByRole('button', { name: 'Yes, clear this path' }).click();
  await page.getByText('has been cleared. You are back at step 1.').waitFor();
  assert.equal(await heading(page), 'Prepare the conversation');
  assert.equal(await page.getByLabel('My own reflections').inputValue(), '');

  await page.reload({ waitUntil: 'domcontentloaded' });
  const s = await saved(page);
  assert.equal(s.paths.family.steps.prepare.reflection, '');
  assert.equal(s.paths.legacy.steps['what-matters'].reflection, 'Sample: legacy note', 'other path untouched');
  assert.equal(s.prep.advisers.contact, 'Sample: notary', 'other prep untouched');
});

await test('larger text: toggles, persists, survives restore', async (page) => {
  const base = await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
  const toggle = page.getByRole('button', { name: 'Larger text' });
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  const big = await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
  assert.ok(big >= base * 1.2, `text grew from ${base} to ${big}`);
  await page.reload({ waitUntil: 'domcontentloaded' });
  assert.equal(await page.getByRole('button', { name: 'Larger text' }).getAttribute('aria-pressed'), 'true');
  await page.goto(BASE + '#your-data', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('Or paste the summary text').fill('# Endly summary\n\n## My wishes\n\n### Wishes\n\n**People I want involved**\n\n> Sam');
  await page.getByRole('button', { name: 'Check this summary' }).click();
  await page.getByRole('button', { name: 'Restore these notes' }).click();
  assert.equal(await page.getByRole('button', { name: 'Larger text' }).getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: 'Larger text' }).click();
  assert.equal((await saved(page)).prefs.textSize, 'standard');
});

await test('shows a clear warning when the browser blocks saving', async (page, context) => {
  await context.addInitScript(() => {
    Storage.prototype.setItem = function () { throw new DOMException('blocked', 'SecurityError'); };
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByText('This browser is not letting Endly save.').waitFor();
  await page.goto(BASE + '#wishes', { waitUntil: 'domcontentloaded' });
  await page.getByLabel('What matters most to me').fill('Sample');
  await page.waitForTimeout(600);
  await page.locator('main').getByText(/Not saved|not letting Endly/).first().waitFor();
});

await test('keyboard only: skip link, nav, path, notes', async (page) => {
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Skip to content');
  await page.keyboard.press('Tab'); // brand
  await page.keyboard.press('Tab'); // Home
  await page.keyboard.press('Tab'); // My wishes
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'My wishes');
  await page.keyboard.press('Enter');
  assert.equal(await heading(page), 'My wishes');
  assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H1', 'focus moves to heading');
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'wish-mattersMost');
  await page.keyboard.type('Typed with keyboard');
  await waitSaved(page);
  await page.goto(BASE + '#home', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Begin Family conversations' }).focus();
  await page.keyboard.press('Enter');
  assert.equal(await heading(page), 'Prepare the conversation');
});

await test('phone layout: no sideways scroll, large targets, nav works', async (page) => {
  for (const hash of ['#home', '#family', '#wishes', '#preparation', '#summary', '#your-data']) {
    await page.goto(BASE + hash, { waitUntil: 'domcontentloaded' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow <= 0, `${hash} overflows by ${overflow}px`);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll('button:not([hidden]), .nav-link')]
        .filter((el) => el.offsetParent !== null)
        .filter((el) => el.getBoundingClientRect().height < 44)
        .map((el) => el.textContent));
    assert.deepEqual(small, [], `${hash} small targets`);
  }
  await page.goto(BASE + '#home', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Larger text' }).tap();
  for (const hash of ['#home', '#family', '#wishes', '#preparation', '#summary', '#your-data']) {
    await page.goto(BASE + hash, { waitUntil: 'domcontentloaded' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow <= 0, `${hash} with larger text overflows by ${overflow}px`);
  }
  await page.goto(BASE + '#home', { waitUntil: 'domcontentloaded' });
  await page.getByRole('link', { name: 'Preparation' }).first().tap();
  assert.equal(await heading(page), 'Preparation notes');
}, { ...devices['iPhone 13'] });

await test('artifact build works inside a frame (as deployed)', async (page) => {
  await page.setContent(`<iframe id="f" src="${BASE}artifact.html" style="width:420px;height:900px"></iframe>`);
  const frame = page.frameLocator('#f');
  await frame.getByRole('heading', { name: 'Hard conversations, gently prepared' }).waitFor();
  await frame.getByRole('link', { name: 'My wishes' }).first().click();
  await frame.getByLabel('What matters most to me').fill('Sample: framed note');
  await frame.getByRole('status').filter({ hasText: /Saved on this device|Guardado en este dispositivo/ }).first().waitFor();
  await page.setContent(`<iframe id="f" src="${BASE}artifact.html" style="width:420px;height:900px"></iframe>`);
  const again = page.frameLocator('#f');
  await again.getByRole('heading', { name: 'My wishes' }).waitFor();
  assert.equal(await again.getByLabel('What matters most to me').inputValue(), 'Sample: framed note');
  await again.getByRole('link', { name: 'Summary' }).first().click();
  await again.getByRole('button', { name: 'Copy summary' }).waitFor();
  assert.equal(await again.getByRole('button', { name: 'Print summary' }).count(), 0);
  assert.equal(await again.getByRole('button', { name: 'Download as Markdown' }).count(), 0);
  await again.getByText('downloading and printing are not available').waitFor();
  const md = await again.locator('#summary-markdown').inputValue();
  await again.getByRole('link', { name: 'Your data' }).first().click();
  await again.getByLabel('Or paste the summary text').fill(md);
  await again.getByRole('button', { name: 'Check this summary' }).click();
  await again.getByRole('button', { name: 'Restore these notes' }).click();
  await again.getByText('Restored 1 note.').waitFor();
});

// --- Spanish care-wishes flow (#cuidados) -------------------------------------------------

const OPEN_SELF = 'He estado pensando en cómo me gustaría que me cuidaran';
const OPEN_OTHER = 'Hay algo de lo que me gustaría hablar contigo';

await test('cuidados: "Quiero hablar de mis deseos", next step saved, survives reload', async (page) => {
  await page.getByRole('link', { name: /Hablar de los cuidados/ }).click();
  assert.equal(new URL(page.url()).hash, '#cuidados');
  assert.equal(await heading(page), '¿Por dónde quieres empezar?');
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'es');
  await page.getByRole('button', { name: /Quiero hablar de mis deseos/ }).click();
  assert.equal(await heading(page), 'Quiero hablar de mis deseos');
  assert.match(await page.locator('.starter-text').innerText(), new RegExp(OPEN_SELF));
  await page.getByLabel('Mis propias reflexiones').fill('Ejemplo ficticio: seguir yendo al huerto los domingos.');
  await waitSaved(page);
  await page.getByRole('button', { name: 'Continuar' }).click();
  assert.equal(await heading(page), 'Un posible siguiente paso');
  await page.getByLabel('Qué', { exact: true }).fill('Tomar un café con la tía Carmen (ficticia)');
  await page.getByLabel('Quién', { exact: true }).fill('Yo');
  await page.getByLabel('Cuándo volver a mirarlo').selectOption({ label: 'En unos meses' });
  await waitSaved(page);
  await page.getByText('no significa que la familia esté de acuerdo').waitFor();
  await page.getByRole('button', { name: 'Guardar y terminar' }).click();
  assert.equal(await heading(page), 'Por ahora, es suficiente');
  const next = page.locator('.care-next-summary');
  assert.match(await next.innerText(), /Tomar un café con la tía Carmen[\s\S]*Yo[\s\S]*En unos meses/);

  const data = await saved(page);
  assert.deepEqual(data.care, {
    start: 'self', stage: 'done', reflection: 'Ejemplo ficticio: seguir yendo al huerto los domingos.',
    nextAction: 'Tomar un café con la tía Carmen (ficticia)', nextWho: 'Yo', nextWhen: 'months', nextSkipped: false,
  });

  // Close-and-reopen equivalent: reload with no hash resumes the flow where it was left.
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  assert.equal(await heading(page), 'Por ahora, es suficiente');
  assert.match(await page.locator('.care-next-summary').innerText(), /En unos meses/);
  await page.getByRole('button', { name: 'Volver a la pregunta' }).click();
  assert.equal(await page.getByLabel('Mis propias reflexiones').inputValue(), 'Ejemplo ficticio: seguir yendo al huerto los domingos.');
  await page.reload({ waitUntil: 'domcontentloaded' });
  assert.equal(await heading(page), 'Quiero hablar de mis deseos');

  // Nothing leaves the browser: only the one local key holds the next step.
  const keys = await page.evaluate(() => Object.keys(localStorage));
  assert.deepEqual(keys, ['endly.v1']);

  // Summary keeps the three note kinds apart and carries the next step.
  await page.getByRole('link', { name: 'Resumen', exact: true }).first().click();
  const md = await page.locator('#summary-markdown').inputValue();
  assert.match(md, /## Hablar de los cuidados[\s\S]*Punto de partida: Quiero hablar de mis deseos\.[\s\S]*\*\*Qué\*\*\n\n> Tomar un café/);
}, { locale: 'es-ES' });

await test('cuidados: "Quiero iniciar una conversación con alguien", skip the next step', async (page) => {
  await page.goto(BASE + '#cuidados', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Quiero iniciar una conversación con alguien/ }).click();
  assert.equal(await heading(page), 'Quiero iniciar una conversación con alguien');
  assert.match(await page.locator('.starter-text').innerText(), new RegExp(OPEN_OTHER));
  assert.match(await page.locator('.question').innerText(), /^¿Qué te gustaría entender mejor/);
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: 'Omitir este paso' }).click();
  assert.equal(await heading(page), 'Por ahora, es suficiente');
  await page.getByText('Sin siguiente paso por ahora, y está bien.').waitFor();
  assert.equal(await page.locator('.care-next-summary').count(), 0);
  let data = await saved(page);
  assert.equal(data.care.nextSkipped, true);
  assert.equal(data.care.nextAction, '');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByText('Sin siguiente paso por ahora, y está bien.').waitFor();
  const text = (await page.locator('main').innerText()).toLowerCase();
  for (const bad of ['streak', 'racha', 'cuenta atrás', 'días restantes', 'date prisa']) assert.ok(!text.includes(bad), bad);

  // Changing the starting point keeps the notes; starting over clears only this flow.
  await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('endly.v1'));
    s.wishes.mattersMost = 'Sample: keep me';
    localStorage.setItem('endly.v1', JSON.stringify(s));
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Empezar de nuevo…' }).click();
  await page.getByRole('button', { name: 'Sí, empezar de nuevo' }).click();
  assert.equal(await heading(page), '¿Por dónde quieres empezar?');
  data = await saved(page);
  assert.equal(data.care.start, null);
  assert.equal(data.wishes.mattersMost, 'Sample: keep me');
}, { locale: 'es-ES' });

await test('cuidados: large-print card has no private notes; print preview on a narrow screen', async (page) => {
  // Works with no notes at all.
  await page.goto(BASE + '#cuidados', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Quiero iniciar una conversación/ }).tap();
  await page.getByRole('button', { name: 'Ver tarjeta en letra grande' }).tap();
  assert.equal(await heading(page), 'Tarjeta para la conversación');
  const card = page.locator('.care-card');
  assert.match(await card.innerText(), new RegExp(OPEN_OTHER));
  await page.getByRole('button', { name: 'Imprimir tarjeta' }).waitFor();
  await page.getByRole('button', { name: 'Atrás' }).tap();
  assert.equal(await heading(page), 'Quiero iniciar una conversación con alguien');

  // With a private note written, the card still shows only prepared text.
  await page.getByRole('button', { name: 'Cambiar punto de partida' }).tap();
  await page.getByRole('button', { name: /Quiero hablar de mis deseos/ }).tap();
  await page.getByLabel('Mis propias reflexiones').fill('NOTA PRIVADA ficticia');
  await waitSaved(page);
  await page.getByRole('button', { name: 'Ver tarjeta en letra grande' }).tap();
  const cardText = await card.innerText();
  assert.match(cardText, new RegExp(OPEN_SELF));
  assert.ok(!cardText.includes('NOTA PRIVADA'), 'card must not contain notes');
  const fontPx = await page.locator('.care-card-opening').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  assert.ok(fontPx >= 26, `card text is ${fontPx}px`);
  let overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 0, `card overflows by ${overflow}px`);
  await page.screenshot({ path: 'test-results/cuidados-card-phone.png', fullPage: true });

  // Reload on the card keeps the card.
  await page.reload({ waitUntil: 'domcontentloaded' });
  assert.equal(await heading(page), 'Tarjeta para la conversación');

  // Print preview: only the card prints, at large size, nothing else from the page.
  await page.emulateMedia({ media: 'print' });
  for (const sel of ['.prototype-banner', '.site-header', '.site-footer', 'main h1', '.back-link']) {
    assert.equal(await page.locator(sel).first().isVisible(), false, `${sel} hidden in print`);
  }
  assert.ok(await card.isVisible(), 'card prints');
  const printPx = await page.locator('.care-card-opening').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  assert.ok(printPx >= 30, `printed card text is ${printPx}px`);
  overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  assert.ok(overflow <= 0, `print preview overflows by ${overflow}px`);
  await page.screenshot({ path: 'test-results/cuidados-card-print-preview-phone.png', fullPage: true });
}, { ...devices['iPhone 13'], locale: 'es-ES' });

await test('cuidados: inside the frame (as deployed), no print button, flow still works', async (page) => {
  await page.setContent(`<iframe id="f" src="${BASE}artifact.html#cuidados" style="width:390px;height:844px"></iframe>`);
  const frame = page.frameLocator('#f');
  await frame.getByRole('button', { name: /Quiero hablar de mis deseos/ }).click();
  await frame.getByRole('button', { name: 'Ver tarjeta en letra grande' }).click();
  await frame.locator('.care-card').waitFor();
  assert.equal(await frame.getByRole('button', { name: 'Imprimir tarjeta' }).count(), 0);
  await frame.getByText('En esta vista no se puede imprimir').waitFor();
}, { locale: 'es-ES' });

await test('cuidados: phone screenshots, larger text', async (page) => {
  await page.goto(BASE + '#cuidados', { waitUntil: 'domcontentloaded' });
  await page.screenshot({ path: 'test-results/cuidados-1-start-phone.png', fullPage: true });
  await page.getByRole('button', { name: /Quiero hablar de mis deseos/ }).tap();
  await page.getByLabel('Mis propias reflexiones').fill('Ejemplo ficticio: seguir yendo al huerto los domingos.');
  await page.screenshot({ path: 'test-results/cuidados-2-talk-phone.png', fullPage: true });
  await page.getByRole('button', { name: 'Continuar' }).tap();
  await page.getByLabel('Qué', { exact: true }).fill('Tomar un café con la tía Carmen (ficticia)');
  await page.getByLabel('Quién', { exact: true }).fill('Yo');
  await page.getByLabel('Cuándo volver a mirarlo').selectOption('whenReady');
  await page.screenshot({ path: 'test-results/cuidados-3-next-phone.png', fullPage: true });
  await page.getByRole('button', { name: 'Guardar y terminar' }).tap();
  await page.screenshot({ path: 'test-results/cuidados-4-done-phone.png', fullPage: true });
  await page.getByRole('button', { name: 'Letra grande', exact: true }).tap();
  for (const stage of ['start', 'talk', 'next', 'done', 'card']) {
    await page.evaluate((st) => {
      const s = JSON.parse(localStorage.getItem('endly.v1'));
      s.care.stage = st;
      localStorage.setItem('endly.v1', JSON.stringify(s));
    }, stage);
    await page.reload({ waitUntil: 'domcontentloaded' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow <= 0, `${stage} with larger text overflows by ${overflow}px`);
    const small = await page.locator('main button:visible').evaluateAll((els) =>
      els.map((e) => e.getBoundingClientRect()).filter((r) => r.height < 44).length);
    assert.equal(small, 0, `${stage}: buttons under 44px`);
  }
}, { ...devices['iPhone 13'], locale: 'es-ES' });

// --- Language switch and full Spanish version ----------------------------------------------

// English interface text that must never show up on a Spanish page.
const ENGLISH_LEFTOVERS = [
  'Your notes', 'Next step', 'Skip for now', 'Not started', 'Larger text', 'Choose a path', 'Saved on this device',
  'Preparation', 'My wishes', 'Summary', 'Your data', 'Prototype', 'Delete', 'Restore', 'Begin', 'Resume', 'Step ',
  'Question', 'Cancel', 'Where it is kept', 'Who knows', 'Copy summary', 'Nothing written', 'Home',
];

await test('language: switch to Spanish and back; notes and place are kept; choice survives reload', async (page) => {
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
  await page.getByRole('button', { name: `Begin Family conversations` }).click();
  await page.getByLabel('My own reflections').fill('Sample: same note in both languages');
  await waitSaved(page);
  await page.getByRole('button', { name: 'Ver Endly en español' }).click();
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'es');
  assert.equal(await heading(page), 'Preparar la conversación');
  assert.equal(await page.getByLabel('Mis propias reflexiones').inputValue(), 'Sample: same note in both languages');
  assert.equal(await page.evaluate(() => document.activeElement?.classList.contains('lang-toggle')), true, 'focus stays on the switch');
  assert.equal((await saved(page)).prefs.lang, 'es');
  await page.reload({ waitUntil: 'domcontentloaded' });
  assert.equal(await heading(page), 'Preparar la conversación');
  await page.getByRole('link', { name: 'Inicio', exact: true }).click();
  assert.equal(await heading(page), 'Conversaciones difíciles, preparadas con cuidado');
  assert.match(await page.locator('[data-path="family"]').innerText(), /Estabas en el paso 1: Preparar la conversación/);
  await page.getByRole('button', { name: 'View Endly in English' }).click();
  assert.equal(await heading(page), 'Hard conversations, gently prepared');
  assert.equal((await saved(page)).paths.family.steps.prepare.reflection, 'Sample: same note in both languages');
});

await test('language: a Spanish browser opens in Spanish; every page is fully Spanish', async (page) => {
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'es');
  assert.equal(await heading(page), 'Conversaciones difíciles, preparadas con cuidado');
  // Walk a whole path in Spanish.
  await page.getByRole('button', { name: 'Empezar Relevo en la empresa familiar' }).click();
  assert.equal(await page.locator('.step-count').innerText(), 'Paso 1 de 4');
  await page.getByLabel('Mis propias reflexiones').fill('Ejemplo: empezar por la contabilidad');
  await page.getByLabel('Lo que acordamos juntos').fill('Ejemplo: vernos cada mes');
  await page.getByLabel('Pendiente, para retomar').fill('Ejemplo: ¿quién firma?');
  await waitSaved(page);
  await page.getByRole('button', { name: 'Siguiente paso' }).click();
  await page.getByRole('button', { name: 'Saltar por ahora' }).click();
  assert.match(await page.locator('.stepper-btn').nth(1).innerText(), /Omitido por ahora/);
  assert.match(await page.locator('.stepper-btn').nth(0).innerText(), /Con notas/);
  await page.getByRole('button', { name: 'Hacer una pausa y volver más tarde' }).click();
  await page.getByText('En pausa. Tus notas están guardadas').waitFor();
  // Wishes and preparation.
  await page.getByRole('link', { name: 'Mis deseos', exact: true }).first().click();
  await page.getByLabel('Personas que quiero que participen').fill('Ejemplo: Sam');
  await page.getByRole('link', { name: 'Preparación', exact: true }).click();
  await page.getByLabel('Dónde se guarda').first().fill('Ejemplo: carpeta azul');
  await waitSaved(page);
  // Every page, checked for leftover English.
  for (const hash of ['home', 'family', 'legacy', 'succession', 'cuidados', 'wishes', 'preparation', 'summary', 'your-data']) {
    await page.goto(BASE + '#' + hash, { waitUntil: 'domcontentloaded' });
    await page.locator('main h1').first().waitFor();
    const text = await page.locator('body').innerText();
    for (const en of ENGLISH_LEFTOVERS) {
      assert.ok(!new RegExp(`\\b${en.trim()}\\b`).test(text), `#${hash} still shows “${en.trim()}”`);
    }
    assert.ok((await page.title()).endsWith('Endly'));
  }
  // The Spanish summary restores after deleting everything.
  await page.goto(BASE + '#summary', { waitUntil: 'domcontentloaded' });
  const md = await page.locator('#summary-markdown').inputValue();
  assert.match(md, /^# Resumen de Endly/);
  assert.match(md, /### Paso 2: Distinguir familia, dirección y propiedad\n\nOmitido por ahora\./);
  await page.getByRole('link', { name: 'Tus datos', exact: true }).first().click();
  await page.getByRole('button', { name: /Borrar todas las notas de Endly/ }).click();
  await page.getByRole('button', { name: 'Sí, borrarlo todo' }).click();
  await page.getByText('Se han borrado todas las notas de Endly de este navegador.').waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.lang), 'es', 'deleting notes keeps the language on screen');
  await page.getByLabel('O pega el texto del resumen').fill(md);
  await page.getByRole('button', { name: 'Revisar este resumen' }).click();
  await page.getByRole('heading', { name: 'Se han encontrado 5 notas en este resumen' }).waitFor();
  await page.getByRole('button', { name: 'Recuperar estas notas' }).click();
  await page.getByText('Se han recuperado 5 notas.').waitFor();
  assert.equal((await saved(page)).paths.succession.steps.roles.skipped, true);
}, { locale: 'es-ES' });

await test('language: the care conversation is in English for English readers', async (page) => {
  await page.getByRole('link', { name: /Talking about care/ }).click();
  assert.equal(await heading(page), 'Where would you like to start?');
  await page.getByRole('button', { name: /I want to start a conversation with someone/ }).click();
  assert.match(await page.locator('.starter-text').innerText(), /There’s something I’d like to talk with you about/);
  await page.getByRole('button', { name: 'View large-print card' }).click();
  assert.match(await page.locator('.care-card-opening').innerText(), /^“There’s something/);
});

await test('language: phone header fits in both languages, with larger text', async (page) => {
  for (const sw of [null, 'Ver Endly en español']) {
    if (sw) await page.getByRole('button', { name: sw }).tap();
    for (const large of [false, true]) {
      if (large) await page.locator('.text-toggle:not(.lang-toggle)').tap();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      assert.ok(overflow <= 0, `header overflows by ${overflow}px`);
      const small = await page.locator('header button:visible').evaluateAll((els) =>
        els.map((e) => e.getBoundingClientRect()).filter((r) => r.height < 44).length);
      assert.equal(small, 0, 'header buttons under 44px');
      if (large) await page.locator('.text-toggle:not(.lang-toggle)').tap();
    }
    await page.screenshot({ path: `test-results/lang-home-${sw ? 'es' : 'en'}-phone.png`, fullPage: false });
  }
}, { ...devices['iPhone 13'] });

await test('screenshots for review', async (page) => {
  await page.goto(BASE + '#home', { waitUntil: 'domcontentloaded' });
  await page.screenshot({ path: 'test-results/home-desktop.png', fullPage: true });
  await page.goto(BASE + '#legacy', { waitUntil: 'domcontentloaded' });
  await page.screenshot({ path: 'test-results/workspace-desktop.png', fullPage: true });
}, { viewport: { width: 1280, height: 900 } });

await test('screenshots phone + dark', async (page) => {
  await page.goto(BASE + '#family', { waitUntil: 'domcontentloaded' });
  await page.screenshot({ path: 'test-results/workspace-phone-dark.png', fullPage: true });
}, { ...devices['iPhone 13'], colorScheme: 'dark' });

await browser.close();
stopServer();
console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) process.exit(1);
