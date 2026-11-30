export default { id: 'ebay-final-value-fee-calculator', tier: 'A1', sources: ['eBay US "most categories" final value fee as read on eBay\'s selling-fees page 2026-11-21 (undated): 13.6% of the sale total up to $7,500 + 2.35% above, plus $0.40 per order over $10 ($0.30 at $10 or less); the fee base includes sales tax eBay collects. The assumed Top Rated discount is unconfirmed and off by default.'],
  cases: [
    { name: 'default: 85 + 10 shipping, cost 30, label 8.50, ads 3%, no tax, no discount', inputs: {}, expect: [{ near: 'Net Take-Home Profit', value: 95 - (30 + 8.5 + (95 * 0.136 + 0.40) + 95 * 0.03), tol: 0.01 }] },
    { name: 'sales tax 10 raises the fee base to 105 (revenue unchanged)', inputs: { 'Sales Tax Collected by eBay': 10 }, expect: [{ near: 'Net Take-Home Profit', value: 95 - (30 + 8.5 + (105 * 0.136 + 0.40) + 95 * 0.03), tol: 0.01 }] },
    { name: 'order of 10 or less pays the 0.30 order fee', inputs: { 'Item Selling Price': 6, 'Shipping Charged to Buyer': 4, 'Product Cost (COGS)': 0, 'Actual Shipping & Label': 0, 'Promoted Listings Ad Rate': 0 }, expect: [{ near: 'Net Take-Home Profit', value: 10 - (10 * 0.136 + 0.30), tol: 0.01 }] },
  ] };
