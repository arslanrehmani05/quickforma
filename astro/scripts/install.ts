/**
 * "Install the app" support (no framework, about 1 KB).
 *  - Marks <html> with data-platform (ios | android | desktop) so /app can show the right steps first.
 *  - Chromium browsers fire beforeinstallprompt: we keep the event and every element with [data-install] opens the native install dialog.
 *    Everywhere else (iPhone/iPad, Firefox, Safari) those elements are plain links to /app, which explains how to add the app step by step.
 *  - When the site already runs as an installed app (display-mode: standalone) the html element gets .qf-installed and the install buttons are hidden by CSS.
 */
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
let deferred: InstallEvent | null = null;
const root = document.documentElement;
const ua = navigator.userAgent;
const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
root.dataset.platform = isIOS ? 'ios' : /Android/.test(ua) ? 'android' : 'desktop';

const standalone = () => window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
if (standalone()) root.classList.add('qf-installed');
window.matchMedia('(display-mode: standalone)').addEventListener?.('change', () => root.classList.toggle('qf-installed', standalone()));

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as InstallEvent; root.classList.add('qf-can-install'); });
window.addEventListener('appinstalled', () => { deferred = null; root.classList.remove('qf-can-install'); root.classList.add('qf-installed'); });

document.addEventListener('click', async (e) => {
  const t = (e.target as HTMLElement).closest('[data-install]');
  if (!t || !deferred) return; // no native prompt available: let the link go to /app
  e.preventDefault();
  const ev = deferred; deferred = null; root.classList.remove('qf-can-install');
  try { await ev.prompt(); await ev.userChoice; } catch { /* dismissed */ }
});
