// Minimal dependency-free Chrome DevTools Protocol client (Node 22+ global WebSocket and fetch).
// Dev tool for the Astro migration browser smoke tests; not part of the site or the test suite.
// Start Chrome yourself, e.g.:
//   "$CHROME_PATH" --headless=new --remote-debugging-port=9333 --user-data-dir=/tmp/qf-chrome \
//      --disable-gpu --disable-background-timer-throttling --disable-renderer-backgrounding --disable-backgrounding-occluded-windows about:blank
export async function openPage(port = 9333) {
  const t = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  let id = 0, closed = false; const pending = new Map(); const listeners = [];
  const logs = []; const exceptions = []; const netFails = []; const requests = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) { const { res, rej } = pending.get(d.id); pending.delete(d.id); d.error ? rej(new Error(JSON.stringify(d.error))) : res(d.result); }
    else if (d.method) {
      if (d.method === 'Runtime.consoleAPICalled') logs.push({ type: d.params.type, text: d.params.args.map(a => a.value ?? a.description ?? '').join(' ') });
      if (d.method === 'Runtime.exceptionThrown') exceptions.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
      if (d.method === 'Log.entryAdded') logs.push({ type: 'log:' + d.params.entry.level, text: d.params.entry.text + ' ' + (d.params.entry.url || '') });
      if (d.method === 'Network.loadingFailed') netFails.push({ url: requests.find(r => r.id === d.params.requestId)?.url, err: d.params.errorText });
      if (d.method === 'Network.requestWillBeSent') requests.push({ id: d.params.requestId, url: d.params.request.url });
      listeners.forEach(l => l(d));
    }
  };
  ws.onclose = () => { for (const { rej } of pending.values()) rej(new Error('websocket closed')); pending.clear(); closed = true; };
  const send = (method, params = {}) => new Promise((res, rej) => { if (closed) return rej(new Error('websocket closed')); const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); const to = setTimeout(() => { if (pending.has(i)) { pending.delete(i); rej(new Error('cdp timeout ' + method)); } }, 30000); });
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable'); await send('Network.enable');
  const evalJs = async (expr) => { const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const goto = async (url, wait = 2500) => { logs.length = exceptions.length = netFails.length = requests.length = 0; const loaded = new Promise(r => { const l = (d) => { if (d.method === 'Page.loadEventFired') { listeners.splice(listeners.indexOf(l), 1); r(); } }; listeners.push(l); }); await send('Page.navigate', { url }); await Promise.race([loaded, sleep(20000)]); await sleep(wait); };
  const close = async () => { try { await fetch(`http://127.0.0.1:${port}/json/close/${t.id}`); } catch {} ws.close(); };
  const onEvent = (fn) => { listeners.push(fn); return () => listeners.splice(listeners.indexOf(fn), 1); };
  return { send, evalJs, goto, sleep, close, onEvent, logs, exceptions, netFails, requests };
}
export const SET_INPUT = `window.__setInput = (el, v) => { const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value'); d.set.call(el, String(v)); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };`;
