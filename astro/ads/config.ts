/**
 * Google AdSense configuration. Ads are OFF while `client` is empty: no script loads and every <AdSlot> renders nothing.
 *
 * To switch ads on after AdSense approval:
 *  1. Set `client` to your publisher ID ("ca-pub-1234567890123456").
 *  2. Create one display ad unit per slot below in AdSense (Ads > By ad unit > Display ads, responsive) and paste each data-ad-slot ID.
 *  3. Add public/ads.txt with the line AdSense gives you: google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0
 *  4. In AdSense > Privacy & messaging, publish the European regulations (GDPR) message; Google shows it to visitors in the EEA, UK and
 *     Switzerland through the same AdSense script, so no extra code is needed.
 * Placement rules (see AdSlot.astro): never inside a tool or game, never in the first screen, a reserved height for every slot.
 */
export const ADSENSE = {
  client: '',
  slots: {
    belowTool: '', // tool pages: after the tool, before the guide
    inContent: '', // tool pages: inside the guide, before the FAQ
    belowGame: '', // game pages: after the game, before the guide
  },
} as const;

export type AdSlotName = keyof typeof ADSENSE.slots;
export const adsEnabled = (): boolean => ADSENSE.client.startsWith('ca-pub-');
