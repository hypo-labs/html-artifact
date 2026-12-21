// The page's theme picker must win even inside a host (such as the claude.ai viewer)
// that owns data-theme on the root and pins color-scheme there. With the picker on
// System, the page follows the host's explicit theme, or the OS when the host has none.
// A page made in one color mode has no picker and keeps that mode in every combination.
// Run from the repository root after installing Playwright (see README).
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { writeFileSync, mkdtempSync } = require('node:fs');
const { join } = require('node:path');
const { tmpdir } = require('node:os');
const { generateHtml } = require('../skills/html-artifact/scripts/generate.cjs');

const example = require('../skills/html-artifact/examples/guide.pt-BR.json');
const folder = mkdtempSync(join(tmpdir(), 'theme-'));
const file = join(folder, 'page.html');
writeFileSync(file, generateHtml(example));
const single = {};
for (const mode of ['light', 'dark']) {
  single[mode] = join(folder, mode + '.html');
  writeFileSync(single[mode], generateHtml({ ...example, colorMode: mode }));
}
const shown = () => {
  const red = Number(getComputedStyle(document.body).backgroundColor.match(/rgb\((\d+)/)[1]);
  return red > 127 ? 'light' : 'dark';
};

(async () => {
  const browser = await chromium.launch(process.env.PLAYWRIGHT_CHANNEL ? { channel: process.env.PLAYWRIGHT_CHANNEL } : {});
  const failures = [];
  for (const os of ['light', 'dark']) {
    for (const host of [null, 'light', 'dark']) {
      const page = await browser.newPage({ colorScheme: os });
      await page.addInitScript(host => {
        const apply = () => {
          const root = document.documentElement;
          if (host) { if (root.dataset.theme !== host) root.dataset.theme = host; }
          else if (root.hasAttribute('data-theme')) root.removeAttribute('data-theme');
          root.style.setProperty('color-scheme', host || 'normal');
        };
        new MutationObserver(apply).observe(document, { attributes: true, subtree: true, attributeFilter: ['data-theme'] });
        document.addEventListener('DOMContentLoaded', apply);
        apply();
      }, host);
      await page.goto('file://' + file);
      for (const pick of ['system', 'light', 'dark']) {
        const shown = await page.evaluate(pick => {
          const input = document.querySelector(`#settings input[name=appearance][value=${pick}]`);
          input.checked = true;
          input.dispatchEvent(new Event('change', { bubbles: true }));
          const red = Number(getComputedStyle(document.body).backgroundColor.match(/rgb\((\d+)/)[1]);
          return red > 127 ? 'light' : 'dark';
        }, pick);
        const expected = pick !== 'system' ? pick : (host || os);
        if (shown !== expected) failures.push(`os=${os} host=${host || 'system'} picker=${pick}: ${shown}, expected ${expected}`);
      }
      for (const mode of ['light', 'dark']) {
        await page.goto('file://' + single[mode]);
        const result = await page.evaluate(() => ({
          picker: document.querySelectorAll('#settings input[name=appearance]').length,
          settings: document.querySelectorAll('#settings input[type=radio]').length,
          meta: document.querySelector('meta[name="color-scheme"]').content
        }));
        result.shown = await page.evaluate(shown);
        const expected = { picker: 0, settings: 18, meta: mode, shown: mode };
        if (JSON.stringify(result) !== JSON.stringify(expected)) {
          failures.push(`os=${os} host=${host || 'system'} page made in ${mode}: ${JSON.stringify(result)}`);
        }
      }
      await page.close();
    }
  }
  await browser.close();
  assert.deepEqual(failures, []);
  console.log('Theme picker verified against a host that owns data-theme, in 18 combinations, and one-mode pages in 12.');
})().catch(error => { console.error(error.message); process.exitCode = 1; });
