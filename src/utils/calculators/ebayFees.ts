/**
 * eBay (US) final value fee, "most categories".
 * Source: eBay "Selling fees" page (https://www.ebay.com/help/selling/fees-credits-invoices/selling-fees?id=4822), read 2026-11-21. The page shows NO effective date, so the schedule
 * is recorded "as read" on that date and must be re-checked on a schedule:
 *   - fee base = the TOTAL AMOUNT OF THE SALE: item price + handling + shipping collected from the buyer + sales tax collected (some shipping exceptions apply);
 *   - 13.6% of the total up to $7,500, calculated per item, plus 2.35% of the portion over $7,500;
 *   - per-order fee: $0.30 for orders of $10.00 or less, $0.40 for orders over $10.00.
 * Not modelled: category exceptions (Books, Movies and Music 15.3%; Jewelry and Watches 15% to $5,000 then 9%; Women's Bags and Handbags 15% to $2,000 then 9%; Athletic Shoes 8% at $150 or more; Coins
 * 13.25%; NFTs 5%; some Business and Industrial categories 3%), performance surcharges (Below Standard +6%, high item-not-as-described +5%), promoted listings and store fees.
 * The page states no Top Rated Plus fee discount; the calculator's optional 10% discount is therefore UNCONFIRMED and is applied as before (to the whole fee) so behaviour only changes where the schedule changed.
 */
export interface EbaySchedule { id: string; label: string; asOf: string; rate: number; thresholdAmount: number; rateOverThreshold: number; orderFeeSmall: number; orderFeeLarge: number; smallOrderLimit: number }

export const EBAY_FEE_SCHEDULES: Record<string, EbaySchedule> = {
  /** Current: as read on eBay's fee page 2026-11-21 (page undated). */
  current: { id: 'current', label: 'eBay US most categories, as read 2026-11-21 (page undated)', asOf: '2026-11-21', rate: 0.136, thresholdAmount: 7500, rateOverThreshold: 0.0235, orderFeeSmall: 0.30, orderFeeLarge: 0.40, smallOrderLimit: 10 },
  /** Superseded schedule the calculator used before this correction: 13.25% and a flat $0.30. Kept only for historical comparison; it no longer matches eBay's page. */
  previousCalculator: { id: 'previousCalculator', label: 'Calculator schedule before the correction (13.25%, flat $0.30)', asOf: 'unknown', rate: 0.1325, thresholdAmount: Number.POSITIVE_INFINITY, rateOverThreshold: 0.1325, orderFeeSmall: 0.30, orderFeeLarge: 0.30, smallOrderLimit: 10 },
};
export const CURRENT_EBAY_SCHEDULE = EBAY_FEE_SCHEDULES.current;

/** Final value fee for ONE order whose total amount (item + shipping + handling + sales tax) is `totalAmount`. */
export function ebayFinalValueFee(totalAmount: number, schedule: EbaySchedule = CURRENT_EBAY_SCHEDULE) {
  const total = Math.max(0, Number(totalAmount) || 0);
  const tier1 = Math.min(total, schedule.thresholdAmount);
  const tier2 = Math.max(0, total - schedule.thresholdAmount);
  const percentageFee = tier1 * schedule.rate + (Number.isFinite(tier2) ? tier2 * schedule.rateOverThreshold : 0);
  const orderFee = total === 0 ? 0 : total <= schedule.smallOrderLimit ? schedule.orderFeeSmall : schedule.orderFeeLarge;
  return { percentageFee, orderFee, total: percentageFee + orderFee };
}
