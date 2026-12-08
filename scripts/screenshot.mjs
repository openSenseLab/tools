#!/usr/bin/env node
// Take a 1280×800 screenshot of a tool's website with headless Chrome.
// No npm install needed – requires Node 22+ and Google Chrome / Chromium.
//
//   node scripts/screenshot.mjs tinkercad               # uses `link:` from _tools/tinkercad.md
//   node scripts/screenshot.mjs tinkercad https://…     # use a different URL
//   node scripts/screenshot.mjs --all                   # every tool without a screenshot yet
//   node scripts/screenshot.mjs --all --force           # retake all
//
// Cookie banners and pop-up dialogs are removed automatically (best effort).
// Always look at the result before committing; if a site still looks wrong,
// take a screenshot by hand and save it as assets/screenshots/<name>.png.

import { spawn } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WIDTH = 1280, HEIGHT = 800, PORT = 9333 + Math.floor(Math.random() * 500);
const WAIT_MS = 6000;

const CHROME = process.env.CHROME || [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find(existsSync);

// Runs inside the page: remove consent banners, modal dialogs and their backdrops.
const CLEANUP = `(() => {
  const words = /cookie|consent|privacy|datenschutz|gdpr|tracking/i;
  for (const el of document.querySelectorAll('body *')) {
    const cs = getComputedStyle(el);
    const fixed = cs.position === 'fixed' || cs.position === 'sticky';
    const id = (el.id + ' ' + el.className).toString();
    if ((fixed && words.test(el.innerText || '')) || /onetrust|cookiebot|usercentrics|didomi|iubenda|cookie|consent/i.test(id)) {
      if (el !== document.body && !el.querySelector('main')) el.remove();
    }
  }
  document.querySelectorAll('[role="dialog"], [aria-modal="true"], .modal, .modal-backdrop, .MuiDialog-root, .MuiBackdrop-root')
    .forEach(el => el.remove());
  document.documentElement.style.overflow = document.body.style.overflow = 'auto';
  return true;
})()`;

const sleep = ms => new Promise(r => setTimeout(r, ms));

function linkOf(name) {
  const file = join(ROOT, '_tools', `${name}.md`);
  if (!existsSync(file)) throw new Error(`_tools/${name}.md not found`);
  const m = readFileSync(file, 'utf8').match(/^link:\s*(\S+)/m);
  if (!m) throw new Error(`no "link:" in _tools/${name}.md`);
  return m[1];
}

async function startChrome() {
  if (!CHROME) throw new Error('Chrome/Chromium not found – set CHROME=/path/to/chrome');
  const profile = mkdtempSync(join(tmpdir(), 'shot-'));
  const proc = spawn(CHROME, [
    '--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
    `--window-size=${WIDTH},${HEIGHT}`, '--hide-scrollbars', '--mute-audio',
    '--no-first-run', '--no-default-browser-check', '--lang=en-US', 'about:blank',
  ], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { await fetch(`http://127.0.0.1:${PORT}/json/version`); break; } catch { await sleep(200); }
  }
  return { proc, profile };
}

async function shoot(name, url) {
  url ||= linkOf(name);
  process.stdout.write(`📸 ${name} ← ${url} … `);
  const target = await (await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); pending.get(m.id)?.(m); pending.delete(m.id); };
  const send = (method, params = {}) => new Promise(res => { pending.set(++id, res); ws.send(JSON.stringify({ id, method, params })); });

  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });
  await send('Network.enable');
  await send('Network.setExtraHTTPHeaders', { headers: { 'Accept-Language': 'en-US,en;q=0.9' } });
  await send('Page.enable');
  await send('Page.navigate', { url });
  await sleep(WAIT_MS);
  await send('Runtime.evaluate', { expression: CLEANUP });
  await sleep(600);
  const { result } = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(ROOT, 'assets', 'screenshots', `${name}.png`), Buffer.from(result.data, 'base64'));
  ws.close();
  await fetch(`http://127.0.0.1:${PORT}/json/close/${target.id}`);
  console.log('done');
}

const args = process.argv.slice(2);
if (!args.length) {
  console.log(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(1, 12).join('\n'));
  process.exit(1);
}

const { proc, profile } = await startChrome();
try {
  if (args[0] === '--all') {
    const force = args.includes('--force');
    for (const f of readdirSync(join(ROOT, '_tools')).filter(f => f.endsWith('.md'))) {
      const name = f.slice(0, -3);
      if (force || !existsSync(join(ROOT, 'assets', 'screenshots', `${name}.png`))) {
        await shoot(name).catch(e => console.log(`failed: ${e.message}`));
      }
    }
  } else {
    await shoot(args[0], args[1]);
  }
} finally {
  proc.kill();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true });
}
