// Resolve the accepted Workspace layout once, with the runtime's local shell assets.
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { launchHeadlessPage } from './chrome-cdp.mjs';
import { startLocalHtmlServer } from './html-local-server.mjs';
import { readWorkspaceView } from './workspace-view.mjs';

const directory = new URL('./workspace-template/', import.meta.url);
const sources = JSON.parse(readFileSync(new URL('sources.json', directory), 'utf8'));
const fontBase = 'https://prd-cdn-talkdesk.talkdesk.com/cobalt-utils/assets/3.6.0/fonts/Material-Icons-TD';

export async function captureWorkspaceView(entry, width, height, { scheme } = {}) {
  const server = await startLocalHtmlServer(await readFile(entry), dirname(entry));
  let page;
  try {
    page = await launchHeadlessPage({ width, height });
    if (!page) throw new Error('Chromium is required to resolve this Workspace layout');
    const localOrigin = new URL(server.url).origin;
    const pending = new Set();
    async function intercept({ request, requestId }) {
      const url = new URL(request.url);
      if (url.origin === localOrigin || url.protocol === 'data:' || url.protocol === 'blob:')
        return page.send('Fetch.continueRequest', { requestId });
      const file = Object.hasOwn(sources, url.href) ? sources[url.href] : undefined;
      const font = ['woff2', 'woff', 'ttf'].some(ext => url.href === fontBase + '.' + ext);
      if (!file && !font) return page.send('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' });
      const body = await readFile(new URL(file || 'Material-Icons-TD-3.6.0.ttf', directory));
      return page.send('Fetch.fulfillRequest', { requestId, responseCode: 200,
        responseHeaders: [{ name: 'Content-Type', value: font ? 'font/ttf' : 'image/svg+xml' },
          { name: 'Access-Control-Allow-Origin', value: '*' }], body: body.toString('base64') });
    }
    const stop = page.on('Fetch.requestPaused', event => {
      const job = intercept(event);
      pending.add(job);
      job.then(() => pending.delete(job), () => pending.delete(job));
    });
    try {
      await page.send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
      if (scheme) await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
      await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
      await page.send('Page.navigate', { url: server.url });
      const expression = `(async () => {
        const until = performance.now() + 10000;
        while (!document.querySelector('iframe[data-primary-frame]')?.getBoundingClientRect().width) {
          if (performance.now() > until) throw Error('Missing canonical Workspace business frame');
          await new Promise(r => setTimeout(r, 40));
        }
        const stable = document.createElement('style');
        stable.textContent = '*, *::before, *::after { transition-duration: 0s !important; animation-duration: 0s !important }';
        document.head.append(stable);
        await document.fonts.ready;
        await Promise.all([...document.querySelectorAll('.ws-window img')].map(img => img.decode().catch(() => {})));
        let previous = '', still = 0;
        while (still < 4 && performance.now() < until) {
          const frame = document.querySelector('iframe[data-primary-frame]').getBoundingClientRect();
          const geometry = [frame.x,frame.y,frame.width,frame.height].join(',');
          still = previous === geometry ? still + 1 : 0;
          previous = geometry;
          await new Promise(r => setTimeout(r, 75));
        }
        return (${readWorkspaceView})();
      })()`;
      const result = await page.evaluate(expression, { awaitPromise: true, evalTimeoutMs: 15000 });
      if (!result) throw new Error('The reviewed Workspace has no visible business area');
      return result;
    } finally { stop(); await Promise.allSettled(pending); }
  } finally { await page?.close(); await server.close(); }
}
