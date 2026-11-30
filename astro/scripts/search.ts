/**
 * Header search (Cmd/Ctrl+K). Progressive enhancement: the header search link works without JavaScript
 * (it jumps to the tool directory). This script upgrades it to a modal. No React: ~2 KB, loaded on every page.
 * The index (/search-index.json) is fetched only the first time the modal is opened.
 */
type Row = [string, string, string, string, string]; // id, name, category, description, keywords

let rows: Row[] | null = null;
let overlay: HTMLDivElement | null = null;
let input: HTMLInputElement | null = null;
let list: HTMLDivElement | null = null;
let selected = 0;
let results: Row[] = [];
let lastFocus: Element | null = null;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

function build() {
  overlay = document.createElement('div');
  overlay.className = 'fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-xs flex items-start justify-center pt-20 px-4';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Search tools');
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="bg-white border border-slate-200 w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden">
      <div class="p-4 border-b border-slate-200 flex items-center gap-3">
        <input type="text" autocomplete="off" aria-label="Search tools" placeholder="Search tools (e.g. invoice, QR, password)..." class="w-full bg-transparent text-sm text-slate-900 outline-none placeholder-slate-400 font-medium font-sans" />
        <button type="button" data-close class="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200" aria-label="Close search">ESC</button>
      </div>
      <div data-list class="max-h-80 overflow-y-auto p-2 divide-y divide-slate-100"></div>
    </div>`;
  document.body.appendChild(overlay);
  input = overlay.querySelector('input');
  list = overlay.querySelector('[data-list]');
  overlay.addEventListener('click', (e) => { if (e.target === overlay || (e.target as HTMLElement).closest('[data-close]')) close(); });
  input!.addEventListener('input', render);
  input!.addEventListener('keydown', onKey);
}

function render() {
  if (!list || !input) return;
  const q = input.value.trim().toLowerCase();
  const all = rows ?? [];
  results = (q ? all.filter((r) => r[1].toLowerCase().includes(q) || r[3].toLowerCase().includes(q) || r[4].toLowerCase().includes(q)) : all).slice(0, 40);
  selected = 0;
  if (!rows) { list.innerHTML = '<p class="p-8 text-center text-xs text-slate-500">Loading tools…</p>'; return; }
  if (!results.length) { list.innerHTML = `<div class="p-8 text-center text-slate-500 space-y-1"><p class="text-sm font-semibold">No tools found matching "${esc(input.value)}"</p><p class="text-xs text-slate-400">Try "invoice", "qr", "tax", "calculator", or "converter"</p></div>`; return; }
  list.innerHTML = results.map((r, i) => `<a href="/tools/${r[0]}" data-i="${i}" class="p-3 rounded-xl flex items-center justify-between gap-3 hover:bg-slate-50 ${i === 0 ? 'bg-indigo-50/80' : ''}"><span class="min-w-0"><span class="flex items-center gap-2"><span class="text-sm font-bold text-slate-900">${esc(r[1])}</span><span class="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">${esc(r[2])}</span></span><span class="block text-xs text-slate-500 line-clamp-1 mt-0.5">${esc(r[3])}</span></span></a>`).join('');
}

function highlight() {
  list?.querySelectorAll<HTMLElement>('a').forEach((a, i) => a.classList.toggle('bg-indigo-50/80', i === selected));
  list?.querySelector<HTMLElement>(`a[data-i="${selected}"]`)?.scrollIntoView({ block: 'nearest' });
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') { e.preventDefault(); close(); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); selected = results.length ? (selected + 1) % results.length : 0; highlight(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); selected = results.length ? (selected - 1 + results.length) % results.length : 0; highlight(); }
  else if (e.key === 'Enter' && results[selected]) { e.preventDefault(); window.location.assign(`/tools/${results[selected][0]}`); }
}

async function open() {
  if (!overlay) build();
  lastFocus = document.activeElement;
  overlay!.hidden = false;
  input!.value = '';
  render();
  input!.focus();
  if (!rows) {
    try { rows = (await (await fetch('/search-index.json')).json()) as Row[]; } catch { rows = []; }
    render();
  }
}

function close() {
  if (overlay) overlay.hidden = true;
  (lastFocus as HTMLElement | null)?.focus?.();
}

document.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest('[data-search-trigger]');
  if (t) { e.preventDefault(); void open(); }
});
// /?search=1 (the app shortcut "Search tools") opens the search straight away
if (new URLSearchParams(location.search).get('search') === '1') void open();
document.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); overlay && !overlay.hidden ? close() : void open(); }
});
