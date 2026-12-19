// Optional sources, author and review fields on encyclopedia entries: validated like every other field, shown only
// when real, and never invented. Field names in Sanity: sources[] {title, url, publisher}, author, reviewedBy, reviewedOn.
import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { normalizeEntry, cleanSourceUrl, isPastIsoDate } from '../../astro/lib/encyclopedia/validate';
import { EntryBody, formatReviewDate } from '../../astro/components/encyclopedia/EntryBody';

const good = (over: any = {}) => ({ _id: 'd1', _rev: 'r1', _updatedAt: '2026-01-01T00:00:00Z', title: 'Gross Margin', slug: 'gross-margin', shortDefinition: 'Revenue minus cost of goods sold, as a share of revenue.', ...over });
const render = (over: any) => { const { entry } = normalizeEntry(good(over)); return renderToStaticMarkup(React.createElement(EntryBody, { entry: entry!, tools: [], toc: [] })); };

describe('sources', () => {
  it('keeps valid http(s) sources, trims, and drops bad ones with a repair note', () => {
    const { entry, issues } = normalizeEntry(good({ sources: [
      { title: ' IRS Publication 538 ', url: 'https://www.irs.gov/publications/p538', publisher: ' Internal Revenue Service ' },
      { title: 'No publisher', url: 'http://example.com/a' },
      { title: 'Script link', url: 'javascript:alert(1)' },
      { title: 'Data link', url: 'data:text/html,hi' },
      { title: 'Mail', url: 'mailto:a@b.com' },
      { title: '', url: 'https://example.com/untitled' },
      { title: 'No url' },
      null,
    ] }));
    expect(entry!.sources).toEqual([
      { title: 'IRS Publication 538', url: 'https://www.irs.gov/publications/p538', publisher: 'Internal Revenue Service' },
      { title: 'No publisher', url: 'http://example.com/a' },
    ]);
    expect(issues.some((i) => i.level === 'fix' && /sources: removed 6/.test(i.message))).toBe(true);
  });
  it('ignores a sources value that is not an array, and an entry without sources has none', () => {
    const { entry, issues } = normalizeEntry(good({ sources: 'see wikipedia' }));
    expect(entry!.sources).toEqual([]);
    expect(issues.some((i) => /sources is not an array/.test(i.message))).toBe(true);
    expect(normalizeEntry(good()).entry!.sources).toEqual([]);
  });
  it('cleanSourceUrl accepts only real web links', () => {
    expect(cleanSourceUrl('https://www.sba.gov/')).toBe('https://www.sba.gov/');
    for (const bad of ['', 'sba.gov', 'ftp://x.com/a', 'https://localhost/a', null, 7, 'https://']) expect(cleanSourceUrl(bad as any)).toBeNull();
  });
  it('renders a Sources section with safe links, only when there are sources', () => {
    const html = render({ sources: [{ title: 'IRS Publication 538', url: 'https://www.irs.gov/publications/p538', publisher: 'Internal Revenue Service' }] });
    expect(html).toContain('id="sources"');
    expect(html).toContain('href="https://www.irs.gov/publications/p538"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain('Internal Revenue Service');
    expect(render({})).not.toContain('id="sources"');
  });
});

describe('author and review', () => {
  it('shows a review only when reviewer and a real past date are both present', () => {
    const { entry } = normalizeEntry(good({ author: ' Jane Roe ', reviewedBy: 'John Doe, CPA', reviewedOn: '2026-11-03' }));
    expect(entry).toMatchObject({ author: 'Jane Roe', reviewedBy: 'John Doe, CPA', reviewedOn: '2026-11-03' });
    const html = render({ author: 'Jane Roe', reviewedBy: 'John Doe, CPA', reviewedOn: '2026-11-03' });
    expect(html).toContain('Written by');
    expect(html).toContain('Reviewed by');
    expect(html).toContain('November 3, 2026');
    expect(html).toContain('dateTime="2026-11-03"');
  });
  it.each([
    ['reviewer without a date', { reviewedBy: 'John Doe' }],
    ['date without a reviewer', { reviewedOn: '2026-11-03' }],
    ['not a real date', { reviewedBy: 'John Doe', reviewedOn: '2026-02-31' }],
    ['wrong format', { reviewedBy: 'John Doe', reviewedOn: '11/03/2026' }],
    ['date in the future', { reviewedBy: 'John Doe', reviewedOn: '2999-01-01' }],
  ])('does not show a review: %s', (_n, over) => {
    const { entry, issues } = normalizeEntry(good(over));
    expect(entry!.reviewedBy).toBeUndefined();
    expect(entry!.reviewedOn).toBeUndefined();
    expect(issues.some((i) => i.level === 'warn' && /review not shown/.test(i.message))).toBe(true);
    expect(render(over)).not.toContain('Reviewed by');
  });
  it('shows nothing at all when no credit fields are set (no invented author or review)', () => {
    const html = render({});
    expect(html).not.toContain('entry-byline');
    expect(html).not.toContain('Written by');
    expect(html).not.toContain('Reviewed by');
  });
  it('author alone shows a byline without a review', () => {
    const html = render({ author: 'Jane Roe' });
    expect(html).toContain('Written by');
    expect(html).not.toContain('Reviewed by');
  });
  it('date helpers', () => {
    expect(isPastIsoDate('2026-02-28')).toBe(true);
    expect(isPastIsoDate('2026-02-29')).toBe(false);
    expect(formatReviewDate('2027-03-03')).toBe('March 3, 2027');
  });
});
