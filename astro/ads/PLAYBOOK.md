# QuickForma advertising playbook

**Audience:** any coding agent (or developer) who has to switch ads on, change ad network, or remove ads.
Read this whole file before touching anything ad-related. Update the **Status** and **Log** sections whenever the ad setup changes.

---

## 1. Status

| Item | State (2026-12-08) |
|---|---|
| Ad network | Google AdSense prepared. **Not approved yet, ads OFF.** |
| Publisher ID | none |
| Ad unit IDs | none |
| `public/ads.txt` | does not exist (`/ads.txt` returns 404, which is correct while ads are off) |
| European consent message | not published (it is set up in the AdSense account, not in code) |
| Privacy and About pages | already describe Google AdSense (merged in PR #34) |
| Next step | The owner applies at adsense.google.com |

### Values to fill in at approval

```
Publisher ID:        ca-pub-________________
belowTool ad unit:   __________
inContent ad unit:   __________
belowGame ad unit:   __________
ads.txt line:        google.com, pub-________________, DIRECT, f08c47fec0942fa0
Verification method: (snippet / meta tag / ads.txt) __________
Date approved:       __________
Date switched on:    __________
```

---

## 2. Owner decisions that apply to all ad work

These were stated by the owner. Do not reverse them without asking.

1. **Speed matters more than extra revenue.** Nothing that slows the site gets added casually. A tip-jar widget ("Buy Me a Coffee") was rejected for this reason; do not add one.
2. **All ad code stays in `astro/ads/`.** Pages only contain a one-line `<AdSlot />` placement.
3. **The Sanity Studio (`/studio`) is never tracked, never indexed and never shows ads.**
4. **The site targets the US.** Revenue and traffic judgments are about US visitors.
5. **Merge a pull request only when the owner says to merge that PR.**

---

## 3. How the current setup works

### Files

| File | Role |
|---|---|
| `astro/ads/config.ts` | The single switch. `ADSENSE.client` (publisher ID) and `ADSENSE.slots` (three ad unit IDs). Exports `adsEnabled()`, true only when `client` starts with `ca-pub-`. |
| `astro/ads/AdSlot.astro` | One labeled ad box. Renders **nothing** unless ads are enabled **and** that slot has an ID. Reserves height: 280px under 640px wide, 250px above. |
| `astro/ads/AdLoader.astro` | Inline script that injects `adsbygoogle.js` after `load` + `requestIdleCallback` (2.5s timeout) or on first scroll, tap or key press. Pushes one `adsbygoogle` request per `<ins>` on the page. Renders nothing if ads are off or `allowed={false}`. |
| `astro/ads/README.md` | Short index of this folder. |

### Everything outside the folder that refers to ads

This list is complete. If you add a reference somewhere else, add it here.

| File | What is there |
|---|---|
| `astro/layouts/BaseLayout.astro` | `import AdLoader ...` and `<AdLoader allowed={analytics} />` at the end of `<head>` |
| `astro/pages/tools/[id].astro` | `import AdSlot ...` and `<AdSlot name="belowTool" />` after the tool island |
| `astro/components/ToolSeoSections.astro` | `import AdSlot ...` and `<AdSlot name="inContent" />` just before the FAQ |
| `astro/pages/mind/[game].astro` | `import AdSlot ...` and `<AdSlot name="belowGame" />` after the game island |
| `src/components/legal/PrivacyPolicy.tsx` | Header comment, the "No account needed" card, section 5 "Advertising", a sentence in section 7, "Last updated" date |
| `src/components/legal/AboutUs.tsx` | One sentence saying the site is supported by ads from Google |
| `tests/astro/adsReady.test.ts` | Guards the disclosures, placements, reserved heights, late loading |

### Which pages get what, when ads are on

| Page | Loader | Slots |
|---|---|---|
| Tool pages | yes | 2 (`belowTool`, `inContent`) |
| Game pages | yes | 1 (`belowGame`) |
| Homepage, hubs, Mind hub, encyclopedia, legal pages, `/app`, 404 | yes | none |
| `/studio`, `/offline` | **no** (`analytics={false}` in their layout call) | none |
| Retired-tool 410 pages (`middleware.js`) | no (they do not use the layout) | none |

The loader on pages without slots is deliberate (AdSense can verify the site through it). It also means that **if Auto ads is turned on in the AdSense dashboard, Google will inject ads on all those pages, including the 404 page.** Keep Auto ads off.

### Placement rules

- Never inside a tool or a game, and never between a tool's inputs and its result.
- Never in the first screen.
- Every slot reserves its height so nothing jumps (Cumulative Layout Shift).
- At most two ad units on a page unless the owner asks for more.

---

## 4. Switching AdSense on (after approval)

### 4.1 Owner tasks, in the AdSense dashboard

1. Create three **Display ads, responsive** ad units (Ads → By ad unit). Suggested names: `qf-below-tool`, `qf-in-content`, `qf-below-game`.
2. Confirm **Auto ads is off** for the site.
3. Under **Privacy & messaging**, publish the **European regulations (GDPR)** message. Google delivers it through the same script to visitors in the EEA, UK and Switzerland; no code is needed.
4. Optionally publish the **US state regulations** message in the same place.
5. Send the agent: publisher ID, the three ad unit IDs, and the ads.txt line.

### 4.2 Agent tasks

1. Branch from an up-to-date `main`.
2. Fill in `astro/ads/config.ts`.
3. Create `public/ads.txt` containing exactly the line AdSense shows. It must live in `public/` so it is served at `https://www.quickforma.com/ads.txt`.
4. Measure speed **before** (section 8), on a build with ads off.
5. Run the checks (section 9).
6. Open a PR. On the Vercel preview, ads usually stay blank (the preview domain is not an approved AdSense site); check placement and layout, not ad fill.
7. After the owner says to merge: verify live that `/ads.txt` returns 200, a tool page contains `adsbygoogle`, `/studio` does not, and measure speed **after**.
8. Update sections 1 and 11 of this file.

Never click a live ad, and never ask anyone to. Clicks on your own ads get AdSense accounts suspended.

### 4.3 If AdSense asks for verification before approval

Use the least intrusive option it offers:

- **ads.txt**: add `public/ads.txt` with the line given. Ads stay off.
- **Meta tag**: add `<meta name="google-adsense-account" content="ca-pub-...">` to `BaseLayout.astro`, inside the `analytics &&` block so the Studio never carries it.
- **Code snippet**: set only `client` in `config.ts` and leave all slot IDs empty. The loader then runs and no slot renders.

If you use the third option, `tests/astro/adsReady.test.ts` requires the ID to match `ca-pub-` followed by 16 digits.

---

## 5. Pausing or removing ads

### 5.1 Pause (reversible, preferred)

Set `client: ''` in `astro/ads/config.ts`. No script loads and no slot renders. Leave the privacy text unless the pause is long term. `public/ads.txt` can stay.

### 5.2 Remove completely

1. Delete the folder `astro/ads/`.
2. Remove the import and tag lines in the four files: `BaseLayout.astro`, `tools/[id].astro`, `ToolSeoSections.astro`, `mind/[game].astro`.
3. Delete `public/ads.txt`.
4. Delete `tests/astro/adsReady.test.ts`.
5. In `PrivacyPolicy.tsx`: rewrite section 5 to say the site shows no advertising, restore the card text, remove the advertising mention in section 7, update the header comment and "Last updated".
6. In `AboutUs.tsx`: remove the sentence about ads.
7. Remove the advertising bullet from `CLAUDE.md`.
8. Run the checks (section 9). `grep -rniE "adsense|adsbygoogle|AdSlot|AdLoader" astro src tests public` should return nothing.

---

## 6. Moving to another ad network (Mediavine, Raptive or similar)

**Treat every network-specific detail below as a starting point, not a fact.** Requirements and install steps change. Read the network's current onboarding instructions, and follow them where they differ from this file.

### 6.1 Before deciding

- **Eligibility.** Premium networks set minimum traffic or revenue levels and have changed them more than once. Check the current numbers on their sites. Judge by US sessions: non-US and bot traffic is worth little and may not count.
- **Speed.** A premium network is **not** faster than AdSense. It usually runs more ads per page (sticky footer, sidebar, several in-content units, sometimes video), so pages can get heavier. The reason to move is higher revenue per US visitor. Tell the owner this and let them decide.
- **Control.** Ask the network which ad types can be turned off (video player and interstitials are the heaviest). The owner cares about speed.
- **AdSense account.** Networks that sell through Google demand often require the AdSense account to be in good standing. Do not close it without checking.

### 6.2 What usually changes in this codebase

| Area | AdSense (now) | Typical premium network |
|---|---|---|
| Head script | `AdLoader.astro` injects `adsbygoogle.js` | One network script tag, installed exactly as they specify |
| Placement | Our three `<AdSlot>` boxes | Network places ads itself, from CSS selectors or settings you agree with them |
| `ads.txt` | One line in `public/ads.txt` | Long, frequently updated list, usually served by **redirecting** `/ads.txt` to their hosted file |
| Consent | Google's message inside AdSense | The network's own consent tool |
| Privacy page | AdSense disclosures | The network's required privacy wording |

### 6.3 Steps

1. Branch from `main`.
2. Replace the contents of `AdLoader.astro` with the network's script. Keep the `allowed` prop so `/studio` and `/offline` stay ad-free. Keep it inside `astro/ads/`.
3. **Loading delay:** if their instructions forbid delaying or modifying the script, do not delay it. Tell the owner the speed cost.
4. `AdSlot.astro` and `config.ts`: if the network places ads itself, remove the three `<AdSlot>` lines and delete `AdSlot.astro`. Give them stable places to target instead:
   - the tool: `[data-tool-island]` (never allow ads inside it)
   - the game: `[data-game-island]` (never allow ads inside it)
   - the guide: the `<article>` rendered by `ToolSeoSections.astro` / `GameEducationalSection.tsx`
5. Ask the network to exclude: inside tools and games, `/studio`, `/offline`, `/404`, legal pages.
6. **ads.txt via redirect.** Remove `public/ads.txt` and add a redirect in `vercel.json`:
   ```json
   { "source": "/ads.txt", "destination": "<URL the network gives you>", "statusCode": 301 }
   ```
   Test traps:
   - `tests/astro/deployConfig.test.ts` reads **`astro/deploy/vercel.astro.json`**, requires `statusCode: 301` on every redirect, and its "every destination exists" check expects a built local page. An external destination fails it. If you add the rule to that candidate file too, make the test skip destinations beginning with `https://`.
   - `vercel.json` is edited by hand (it has header rules the generator does not produce). Do not overwrite it with generator output.
   - `tests/astro/retiredTools.test.ts` checks `vercel.json` redirects against retired tool URLs; `/ads.txt` does not conflict.
7. **Content Security Policy:** the site sends none today. If one has been added, allow the network's domains.
8. **Service worker:** `public/sw.js` ignores cross-origin requests, so ad scripts are not cached. No change needed. If `/ads.txt` is ever served from `public/`, it is same-origin and harmless.
9. Rewrite privacy section 5 with the network's required wording, update the About sentence and the "Last updated" date.
10. Rewrite `tests/astro/adsReady.test.ts` for the new setup. Keep the tests that ads never load on the Studio and that the privacy page discloses the partner.
11. Run checks (section 9), measure before and after (section 8), open a PR, and update this file.

Never run AdSense units and a premium network at the same time unless the network's contract explicitly allows it.

---

## 7. Traffic quality (do this before switching ads on)

In early December 2026 the owner saw a rise in clicks from China. The site targets the US, and automated traffic can get an ad account suspended for invalid activity.

- In GA4, look at average engagement time and engaged sessions by country. Near-zero engagement indicates bots.
- If it is bot traffic, the owner can add a Vercel Firewall custom rule (project → Firewall): country is China → **Challenge** (not Deny, so real people can still get through). This is done in the Vercel dashboard, not in code.
- After switching ads on, watch the AdSense policy center for invalid-traffic notices.

---

## 8. Measuring speed

### Baseline with no ads (early December 2026)

Local production build, 390px wide, CPU slowed 4×, 150ms latency, 1.6 Mbps. "Blocking" is the sum of all main-thread time beyond 50ms per task during the whole observation (including deferred analytics), so it is stricter than Lighthouse TBT.

| Page | Main content (LCP) | Blocking | Transfer |
|---|---|---|---|
| `/` | 984 ms | 473 ms | 272 KB |
| `/business` | 844 ms | 546 ms | 258 KB |
| `/tools/markup-margin-calculator` | 848 ms | 447 ms | 289 KB |
| `/mind/math-sprint` | 768 ms | 335 ms | 316 KB |
| `/encyclopedia` | 828 ms | 478 ms | 233 KB |

Compare like with like: localhost against localhost, or live against live.

### Script

Playwright is not a project dependency. Install it in a temporary folder (`npm i playwright && npx playwright install chromium`), save the script there, serve the build with `npx astro preview --port 4329`, then run `node perf.js http://localhost:4329 / /business /tools/markup-margin-calculator /mind/math-sprint /encyclopedia`.

```js
const { chromium } = require('playwright');
(async () => {
  const [base, ...paths] = process.argv.slice(2);
  const browser = await chromium.launch();
  for (const p of paths) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await cdp.send('Network.enable');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    let total = 0;
    cdp.on('Network.loadingFinished', (e) => { total += e.encodedDataLength; });
    await page.addInitScript(() => {
      window.__lcp = 0; window.__tbt = 0; window.__cls = 0;
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__tbt += Math.max(0, e.duration - 50); }).observe({ type: 'longtask', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    });
    await page.goto(base + p, { waitUntil: 'networkidle', timeout: 90000 });
    await page.waitForTimeout(1500);
    const m = await page.evaluate(() => ({ lcp: Math.round(window.__lcp), blocking: Math.round(window.__tbt), cls: Number(window.__cls.toFixed(3)) }));
    console.log(JSON.stringify({ p, ...m, kb: Math.round(total / 1024) }));
    await ctx.close();
  }
  await browser.close();
})();
```

Targets for the measures Google ranks on, from real visitors (Search Console → Core Web Vitals): LCP under 2.5s, CLS under 0.1, INP under 200ms.

---

## 9. Checks before any ad PR

```bash
npx tsc --noEmit
npm run build          # sitemap, sitemap guard, Astro build
npx vitest run         # includes tests/astro/adsReady.test.ts
npm run verify
```

To check the "ads on" rendering without real IDs: temporarily set `client: 'ca-pub-0000000000000000'` and any digits for the three slots, run `npm run astro:build`, and confirm in `dist-astro/`:

- `tools/<any>/index.html` has 2 `class="adsbygoogle"` elements and the loader
- `mind/<any>/index.html` has 1 and the loader
- `studio/index.html` has neither

Then **restore the real values before committing**. Never commit placeholder IDs.

The build rewrites the dates in `public/sitemap.xml`. Do not commit that change unless URLs changed.

---

## 10. Related project rules

- Analytics (GA4 and Clarity) are also loaded late, in `BaseLayout.astro`. They are not part of the ad setup; removing ads must not remove them.
- Search Console ownership is verified by a DNS record, not by any script on the site.
- `CLAUDE.md` and `AGENTS.md` hold the project's general rules. `STRATEGY.md` has older revenue estimates and a network ladder; where it conflicts with this file, this file and the owner's latest instruction win.

---

## 11. Log

Add one line per change: date, what changed, PR.

- 2026-12-05: Privacy and About disclosures, reserved ad slots and late loader added, ads off (PR #34).
- 2026-12-08: All ad code gathered into `astro/ads/` (PR #34). This playbook written.
