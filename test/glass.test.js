import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h, createRef, StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { Glass, GlassButton } from 'sortino-glass';
import { liquidGlass } from 'sortino-glass/vanilla';

const source = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240"><rect width="400" height="240" fill="seagreen"/></svg>'
);
const html = renderToString(h(StrictMode, null,
  h(Glass, { src: source, draggable: true, ref: createRef() }, h(GlassButton, null, 'Save'))
));

test('the server renders accessible HTML without a canvas or browser globals', () => {
  assert.equal(typeof liquidGlass, 'function');
  assert.match(html, /<img [^>]*data-glass-source/);
  assert.match(html, /<button [^>]*type="button"[^>]*>Save<\/button>/);
  assert.doesNotMatch(html, /<canvas/);
});

test('hydration, prop updates, changing children and cleanup', async t => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const bundle = await build({
    stdin: { contents: `
      import { StrictMode, createRef } from 'react';
      import { hydrateRoot } from 'react-dom/client';
      import { Glass, GlassButton } from 'sortino-glass';
      const ref = createRef();
      const view = (label, finish, extra) => <StrictMode>
        <Glass ref={ref} src={${JSON.stringify(source)}} draggable finish={finish}>
          <GlassButton>{label}</GlassButton>
          {extra && <GlassButton>More</GlassButton>}
        </Glass>
      </StrictMode>;
      const root = hydrateRoot(document.querySelector('main'), view('Save'));
      window.app = { ref, update: (...args) => root.render(view(...args)), close: () => root.unmount() };
    `, resolveDir: process.cwd(), loader: 'jsx' },
    bundle: true, write: false, jsx: 'automatic'
  });
  await page.setContent('<main>' + html + '</main>');
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  await page.waitForFunction(() => window.app.ref.current && document.querySelector('[data-renderer]'));
  // A paint after intersection is needed before the drag geometry is measured.
  await page.evaluate(() => new Promise(resolve => {
    const observer = new IntersectionObserver(() => {
      observer.disconnect();
      requestAnimationFrame(() => resolve());
    });
    observer.observe(window.app.ref.current.element);
  }));
  const buttons = page.locator('button');
  const canvas = await page.locator('canvas').elementHandle();
  const start = await buttons.boundingBox();
  await buttons.press('ArrowRight');
  await page.waitForFunction(x => document.querySelector('button').getBoundingClientRect().x > x, start.x);
  await page.evaluate(() => window.app.update('Done', 'regular'));
  await page.getByText('Done').waitFor();
  assert.equal(await canvas.evaluate(el => el === document.querySelector('canvas')), true);
  assert.equal(await page.locator('canvas').count(), 1);
  await page.evaluate(() => window.app.ref.current.reset());
  await page.waitForFunction(() => !document.querySelector('button').style.transform);
  await page.evaluate(() => window.app.update('Done', 'clear', true));
  await page.getByText('More').waitFor();
  await page.waitForFunction(() => document.querySelectorAll('button')[1]?.style.touchAction === 'none');
  assert.equal(await page.locator('canvas').count(), 1);
  await page.evaluate(() => { window.host = window.app.ref.current.element; window.app.close(); });
  assert.equal(await page.evaluate(() => window.host.querySelector('canvas') || window.app.ref.current), null);
  assert.deepEqual(errors, []);
});
