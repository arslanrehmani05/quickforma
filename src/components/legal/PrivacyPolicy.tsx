import React from 'react';
import { Shield, Lock, Eye, CheckCircle2 } from 'lucide-react';

/**
 * Privacy policy. Every statement here is checked against what the site actually does (2026-12-05):
 *  - no tool or game makes a network request (no fetch/XHR in src/components), so what is typed into a tool is not sent anywhere by our code;
 *  - the pages load Google Tag (GA4) and Microsoft Clarity; fonts are self-hosted; Vercel hosts the site; a service worker caches pages on the visitor's device;
 *  - advertising: Google AdSense (section 5 holds the disclosures AdSense requires: third-party cookies, personalized ads, opt-out links,
 *    and consent for visitors in the EEA, UK and Switzerland).
 * If any of that changes (new ad partners, new third-party scripts, accounts), this page must change first.
 */
export const PrivacyPolicy: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      {/* Header */}
      <div className="mb-10 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-sm font-semibold mb-4 border border-indigo-100">
          <Shield className="w-4 h-4" />
          <span>Privacy & Data Protection</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
          Privacy Policy
        </h1>
        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
          QuickForma tools run in your browser. What you type into a tool is not uploaded to our servers. This page also explains the analytics, advertising and other services the site uses.
        </p>
      </div>

      {/* Trust Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <Lock className="w-6 h-6 text-indigo-600 mb-3" />
          <h3 className="text-slate-900 font-bold text-base mb-1">Processed on your device</h3>
          <p className="text-slate-600 text-sm">Calculations, PDF generation and conversions happen in your browser. Our tools send nothing you enter to any server.</p>
        </div>
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <Eye className="w-6 h-6 text-emerald-600 mb-3" />
          <h3 className="text-slate-900 font-bold text-base mb-1">Analytics, disclosed</h3>
          <p className="text-slate-600 text-sm">We measure visits with Google Analytics and Microsoft Clarity. Section 2 lists what they collect and how to opt out.</p>
        </div>
        <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <CheckCircle2 className="w-6 h-6 text-blue-600 mb-3" />
          <h3 className="text-slate-900 font-bold text-base mb-1">No account needed</h3>
          <p className="text-slate-600 text-sm">We do not ask for your name, email or payment details. The site is free and supported by ads from Google; section 5 explains your choices.</p>
        </div>
      </div>

      {/* Policy Content */}
      <div className="space-y-8 text-slate-700 leading-relaxed text-sm sm:text-base border-t border-slate-200 pt-8">
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">1. What you enter into a tool</h2>
          <p>
            The calculators, generators, converters and games on quickforma.com run in your browser. Invoice details, text you paste, passwords you generate, images you choose and the figures you calculate are processed on your device. Our code does not send them to QuickForma or to anyone else, and we do not store them. Closing or reloading the page clears them.
          </p>
          <p className="mt-3">
            Please do not enter information you are not comfortable having on your own device. Browser extensions, shared computers and other software on your device can see what you type, and that is outside our control.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">2. Analytics and cookies</h2>
          <p>We use two analytics services to understand how the site is used and to improve it:</p>
          <ul className="list-disc pl-6 mt-3 space-y-2">
            <li>
              <strong>Google Analytics 4 (Google Tag).</strong> Collects page views, the pages you visit, your approximate location derived from your IP address, device and browser type, language and how you arrived (for example a search result). It uses cookies such as <code>_ga</code>.
            </li>
            <li>
              <strong>Microsoft Clarity.</strong> Provides heatmaps and session replays. It may record how you interact with a page (clicks, taps, scrolling, mouse movement) and which pages you view, and it uses cookies such as <code>_clck</code> and <code>_clsk</code>. Which on-page content Clarity masks is controlled in our Clarity settings, so avoid typing sensitive information into any website you do not need to.
            </li>
          </ul>
          <p className="mt-3">
            These services are operated by Google and Microsoft under their own privacy policies. We use the data to see aggregate trends, not to identify individual visitors, and we do not combine it with a name, email address or account because we do not collect those.
          </p>
          <p className="mt-3">
            <strong>Your choices.</strong> You can block or delete cookies in your browser settings, use a tracking-protection or content-blocking extension, or install the{' '}
            <a className="text-indigo-600 underline" href="https://tools.google.com/dlpage/gaoptout" rel="noopener noreferrer" target="_blank">Google Analytics Opt-out Browser Add-on</a>. The tools work the same with analytics blocked.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">3. Fonts and hosting</h2>
          <p>
            The site's font is served from quickforma.com itself, so loading it does not contact a third party. The site is hosted by Vercel, which processes standard request logs (for example IP address, browser type and the page requested) to deliver the site and keep it secure.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">4. Using QuickForma offline (the installed app)</h2>
          <p>
            When you visit or install QuickForma, your browser may store copies of pages and files on your device (a service worker and browser cache) so that tools you have opened keep working without a connection. This data stays on your device. You can remove it by clearing the site data for quickforma.com in your browser, or by uninstalling the app.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">5. Advertising</h2>
          <p>
            QuickForma is free to use and is supported by ads served by <strong>Google AdSense</strong>. Ads appear in marked spaces outside the tools; they never see what you type into a tool, because that stays on your device.
          </p>
          <ul className="list-disc pl-6 mt-3 space-y-2">
            <li>Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites.</li>
            <li>Google's use of advertising cookies enables it and its partners to serve ads to you based on your visits to this site and/or other sites on the internet.</li>
            <li>
              You can opt out of personalized advertising in{' '}
              <a className="text-indigo-600 underline" href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">Google's Ad Settings</a>. You can also opt out of some third-party vendors' use of cookies for personalized advertising at{' '}
              <a className="text-indigo-600 underline" href="https://www.aboutads.info/choices/" rel="noopener noreferrer" target="_blank">aboutads.info</a>. If you opt out, you may still see ads, but they will not be personalized.
            </li>
            <li>
              Google explains how it uses information from sites that show its ads in{' '}
              <a className="text-indigo-600 underline" href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">How Google uses information from sites or apps that use our services</a>.
            </li>
          </ul>
          <p className="mt-3">
            <strong>Visitors in the European Economic Area, the United Kingdom and Switzerland</strong> are asked for consent through a Google-certified consent message before advertising cookies are used for personalized ads, and can change that choice at any time from the same message.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">6. Security</h2>
          <p>
            Because our tools process what you enter on your own device, that content is not exposed to our servers. No website or device is risk-free: keep your browser and operating system up to date, and use the same care you would with any online tool.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">7. Your rights and contact</h2>
          <p>
            Depending on where you live, you may have rights to access, correct or delete personal data, or to object to its use, including the use of your data for personalized ads. We do not hold your tool inputs and we do not collect names or email addresses from visitors, so the data that can relate to you is mostly the analytics and advertising data held by Google and Microsoft; you can use their tools and the links in section 5 to manage it. For any request or question about this policy, write to support@quickforma.com.
          </p>
        </section>

        <section className="pt-4 border-t border-slate-200">
          <p className="text-slate-500 text-xs sm:text-sm">
            Last updated: December 5, 2026. We will change this page when the way the site handles data changes.
          </p>
        </section>
      </div>
    </div>
  );
};
