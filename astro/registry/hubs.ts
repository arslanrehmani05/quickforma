/**
 * Hub (vertical) and legal page definitions. Copy, titles and descriptions are taken verbatim from the
 * legacy React pages (src/pages/*Page.tsx) and the legacy title/meta logic in src/App.tsx so existing SEO
 * text is preserved. URL paths are the existing public URLs.
 */
export interface HubDef {
  id: string; // vertical id, also the URL path segment
  navKey: string;
  badgePrefix: string;
  badgeSuffix: string;
  h1: string;
  intro: string;
  title: string;
  description: string;
}

export const HUBS: HubDef[] = [
  { id: 'business', navKey: 'business', badgePrefix: 'Professional Business Hub • ', badgeSuffix: ' Client-Side Utilities', h1: 'Business Utilities & Financial Calculators', intro: 'Profit, cash flow, valuation and loan calculators, plus invoices, contracts and other business documents. Every calculation runs in your browser, so nothing you enter is uploaded.', title: 'Free Business Utilities & Financial Calculators | QuickForma', description: 'Free tools for businesses and freelancers: ROI, margins, cash flow, valuation and loan calculators, plus invoices, contracts and business documents. Runs in your browser.' },
  { id: 'ecommerce', navKey: 'ecommerce', badgePrefix: 'Ecommerce & Retail Hub • ', badgeSuffix: ' Merchant Utilities', h1: 'Ecommerce & Retail Calculators', intro: 'Pricing, profit margin, inventory, fulfillment and returns calculators for online stores and retailers. Every calculation runs in your browser, so nothing you enter is uploaded.', title: 'Free Ecommerce & Retail Calculators | QuickForma', description: 'Free ecommerce and retail calculators for pricing, profit margins, bundle pricing, inventory turnover, fulfillment costs and returns. Runs in your browser.' },
  { id: 'marketing', navKey: 'marketing', badgePrefix: 'Marketing & Growth Hub • ', badgeSuffix: ' Performance Utilities', h1: 'Marketing ROI, Media Spend & Funnel Calculators', intro: 'ROAS, Customer Lifetime Value (LTV), CAC, churn rate, and search marketing tools for growth teams, media buyers, and agency marketers. 100% private in-browser execution.', title: 'Free Marketing & Growth Calculators | QuickForma', description: 'Free client-side marketing calculators for CAC, LTV, ROAS, email open rates, conversion rates, and campaign budget planning.' },
  { id: 'operations', navKey: 'operations', badgePrefix: 'Operations & Manufacturing Hub • ', badgeSuffix: ' Industrial Utilities', h1: 'Manufacturing OEE, Supply Chain & Logistics Calculators', intro: 'Overall Equipment Effectiveness (OEE), cycle time, takt time, EOQ, Six Sigma quality, and freight shipping logistics estimators. Client-side industrial models for plant managers and supply chain operators.', title: 'Free Operations & Manufacturing Calculators | QuickForma', description: 'Free client-side operations utilities for EOQ, safety stock, reorder points, machine OEE, cycle time, takt time, and logistics.' },
  { id: 'students', navKey: 'students', badgePrefix: 'QuickForma Students • ', badgeSuffix: ' Academic Utilities', h1: 'Academic Calculators & Study Utilities', intro: 'Zero sign-ups, zero email paywalls, and zero cloud tracking. Every GPA calculation, chemistry formula, physics equation, and citation formatter executes 100% locally inside your browser memory.', title: 'Free Student Tools & Academic Calculators | QuickForma', description: 'Free tools for students to calculate grades, solve math and science problems, analyze statistics, plan study time, and handle everyday academic work.' },
  { id: 'science', navKey: 'science', badgePrefix: 'Science & STEM Hub • ', badgeSuffix: ' Scientific Utilities', h1: 'Physics, Chemistry, Engineering & Mathematics Solvers', intro: "Ohm's law, gas laws, chemical solution molarity, kinematics SUVAT, projectile motion, calculus integration, and advanced statistical distribution solvers. 100% private in-browser computation.", title: 'Free Science, Engineering & STEM Calculators | QuickForma', description: 'Free client-side STEM calculators for physics, chemistry, thermodynamics, structural engineering, electrical formulas, and unit conversions.' },
  { id: 'developers', navKey: 'developers', badgePrefix: 'Developer & Technical Hub • ', badgeSuffix: ' Client-Side Utilities', h1: 'Developer Utilities & Code Tools', intro: 'JSON validators, cryptographic hashers, base64 encoders, regex visualizers, and CIDR subnet calculators. 100% private execution inside your browser with zero remote logging.', title: 'Free Developer Tools & Code Utilities | QuickForma', description: 'Free client-side developer utilities for formatting JSON, testing regex, encoding hashes, decoding JWTs, calculating subnets, and converting data with 100% browser privacy.' },
];

export interface LegalDef { slug: string; title: string; description: string }
export const LEGAL: LegalDef[] = [
  { slug: 'privacy', title: 'Privacy | QuickForma', description: 'QuickForma privacy policy: every tool runs 100% in your browser, and we do not upload or store the data you enter.' },
  { slug: 'terms', title: 'Terms | QuickForma', description: 'Terms of service for using QuickForma free client-side calculators, generators and utilities.' },
  { slug: 'about', title: 'About | QuickForma', description: 'About QuickForma: a privacy-first network of free business, student, developer and science utilities that run entirely in your browser.' },
  { slug: 'contact', title: 'Contact | QuickForma', description: 'Contact the QuickForma team with questions, feedback or tool requests.' },
];

export const MIND_TITLE = 'QuickForma Mind — Mental Math Challenge'; // identical to the Vite site's rendered title
export const MIND_DESCRIPTION = 'Train your mental math speed and accuracy with QuickForma Mind 60-second arithmetic sprints.'; // identical to the Vite site
