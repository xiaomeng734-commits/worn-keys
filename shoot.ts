// Takes the entry's screenshots (Node 22, standard library only): starts desktop Chrome headless,
// opens each scene listed in shots.json from a running `node serve.ts`, waits for the page's
// window.__shotReady, and saves a 1280×800 JPEG into screenshots/ through the DevTools protocol.
//   node serve.ts --port 8093 &   then   node shoot.ts --port 8093 [--chrome <path>]
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const args = process.argv.slice(2);
const opt = (name: string, fallback: string): string => {
  const i = args.indexOf(name);
  return i === -1 ? fallback : args[i + 1]!;
};
const port = opt('--port', '8080');
const chrome = opt('--chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe');
const quality = Number(opt('--quality', '86'));
const shots: { name: string; query: string }[] = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));

const profile = mkdtempSync(join(tmpdir(), 'wornkeys-shot-'));
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=9333', `--user-data-dir=${profile}`, '--window-size=1280,800', '--hide-scrollbars', '--mute-audio', 'about:blank'], { stdio: 'ignore' });

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function pageSocket(): Promise<string> {
  for (let i = 0; i < 50; i += 1) {
    try {
      const list = await (await fetch('http://127.0.0.1:9333/json')).json();
      const page = list.find((t: { type: string }) => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {
      // Chrome is still starting.
    }
    await sleep(200);
  }
  throw new Error('Chrome did not open a debugging port');
}

const ws = new WebSocket(await pageSocket());
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let nextId = 1;
const waiting = new Map<number, (v: any) => void>();
ws.addEventListener('message', (event) => {
  const msg = JSON.parse(String(event.data));
  if (msg.id && waiting.has(msg.id)) {
    waiting.get(msg.id)!(msg.result ?? msg.error);
    waiting.delete(msg.id);
  }
});
function send(method: string, params: object = {}): Promise<any> {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((r) => waiting.set(id, r));
}

await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
for (const shot of shots) {
  await send('Page.navigate', { url: `http://localhost:${port}/${shot.query}` });
  for (let i = 0; i < 100; i += 1) {
    const r = await send('Runtime.evaluate', { expression: 'window.__shotReady === true', returnByValue: true });
    if (r?.result?.value === true) break;
    await sleep(100);
  }
  await sleep(400);
  const image = await send('Page.captureScreenshot', { format: 'jpeg', quality, clip: { x: 0, y: 0, width: 1280, height: 800, scale: 1 } });
  const out = join(here, 'screenshots', shot.name);
  writeFileSync(out, Buffer.from(image.data, 'base64'));
  console.log(`${shot.name}: ${statSync(out).size} bytes`);
}
ws.close();
proc.kill();
