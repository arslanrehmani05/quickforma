/**
 * Vercel Routing Middleware: retired tools answer 410 Gone.
 *
 * On 2026-12-03 QuickForma removed the tools that depend on figures that change often or are hard to keep complete
 * (platform fee schedules, tax tables and IRS limits, exchange rates); on 2026-12-15 it also retired the six test-score tools
 * (GRE, GMAT, SAT/ACT, TOEFL/IELTS, GED, NCAA core GPA), whose score tables change. Their URLs answer 410 so search engines drop
 * them quickly. vercel.json cannot set a 410 status, so this middleware runs only on the paths in config.matcher;
 * every other request is untouched. The list is also read by tests/astro/retiredTools.test.ts.
 */
export const config = {
  matcher: [
    '/tools/amazon-fba-calculator',
    '/amazon-fba-calculator',
    '/tools/amazon-storage-fee-calculator',
    '/amazon-storage-fee-calculator',
    '/tools/ebay-final-value-fee-calculator',
    '/ebay-final-value-fee-calculator',
    '/tools/etsy-fee-calculator',
    '/etsy-fee-calculator',
    '/tools/etsy-listing-renewal-calculator',
    '/etsy-listing-renewal-calculator',
    '/tools/kickstarter-indiegogo-fee-calculator',
    '/kickstarter-indiegogo-fee-calculator',
    '/tools/klarna-afterpay-fee-calculator',
    '/klarna-afterpay-fee-calculator',
    '/tools/mercari-seller-fee-calculator',
    '/mercari-seller-fee-calculator',
    '/tools/paypal-fee-calculator',
    '/paypal-fee-calculator',
    '/tools/poshmark-fee-calculator',
    '/poshmark-fee-calculator',
    '/tools/square-pos-processing-fee-calculator',
    '/square-pos-processing-fee-calculator',
    '/tools/stripe-fee-calculator',
    '/stripe-fee-calculator',
    '/tools/walmart-marketplace-fee-calculator',
    '/walmart-marketplace-fee-calculator',
    '/tools/shopify-fee-calculator',
    '/shopify-fee-calculator',
    '/tools/shopify-pos-fee-calculator',
    '/shopify-pos-fee-calculator',
    '/tools/tiktok-shop-fee-calculator',
    '/tiktok-shop-fee-calculator',
    '/tools/woocommerce-profit-calculator',
    '/woocommerce-profit-calculator',
    '/tools/payroll-tax-estimator',
    '/payroll-tax-estimator',
    '/tools/take-home-pay-paycheck-calculator',
    '/take-home-pay-paycheck-calculator',
    '/tools/annual-bonus-tax-withholding-calculator',
    '/annual-bonus-tax-withholding-calculator',
    '/tools/side-hustle-tax-calculator',
    '/side-hustle-tax-calculator',
    '/tools/employee-cost-to-employer-calculator',
    '/employee-cost-to-employer-calculator',
    '/tools/stock-option-exercise-calculator',
    '/stock-option-exercise-calculator',
    '/tools/hsa-triple-tax-advantage-calculator',
    '/hsa-triple-tax-advantage-calculator',
    '/tools/roth-ira-growth-calculator',
    '/roth-ira-growth-calculator',
    '/tools/sba-7a-loan-calculator',
    '/sba-7a-loan-calculator',
    '/tools/currency-converter',
    '/currency-converter',
    '/tools/pto-payout-upon-termination',
    '/pto-payout-upon-termination',
    '/tools/severance-pay-calculator',
    '/severance-pay-calculator',
    '/tools/amazon-repricing-margin-calculator',
    '/amazon-repricing-margin-calculator',
    '/tools/chargeback-fee-loss-calculator',
    '/chargeback-fee-loss-calculator',
    '/tools/cross-border-currency-conversion-fee',
    '/cross-border-currency-conversion-fee',
    '/tools/print-on-demand-pod-margin-calculator',
    '/print-on-demand-pod-margin-calculator',
    '/tools/ncaa-core-gpa-calculator',
    '/ncaa-core-gpa-calculator',
    '/tools/gre-score-percentile-calculator',
    '/gre-score-percentile-calculator',
    '/tools/gmat-score-calculator',
    '/gmat-score-calculator',
    '/tools/ged-score-calculator',
    '/ged-score-calculator',
    '/tools/sat-act-concordance-calculator',
    '/sat-act-concordance-calculator',
    '/tools/toefl-ielts-score-converter',
    '/toefl-ielts-score-converter'
  ],
};

const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>This tool has been retired | QuickForma</title>
<style>
  body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", sans-serif; background: #f8fafc; color: #0f172a; }
  main { max-width: 36rem; margin: 0 auto; padding: 4rem 1rem; }
  h1 { font-size: 1.6rem; margin: 0 0 1rem; }
  p { line-height: 1.6; color: #334155; }
  a { color: #4f46e5; }
</style>
</head>
<body>
<main>
  <h1>This tool has been retired</h1>
  <p>We removed this tool because it depended on fees, tax tables or rates that change too often for us to keep accurate.</p>
  <p><a href="/">Browse all QuickForma tools</a> or try the <a href="/tools/markup-margin-calculator">markup and margin calculator</a>.</p>
</main>
</body>
</html>`;

export default function middleware() {
  return new Response(PAGE, {
    status: 410,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'x-robots-tag': 'noindex',
      'cache-control': 'public, max-age=3600',
    },
  });
}
