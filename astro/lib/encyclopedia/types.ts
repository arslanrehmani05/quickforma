export type PortableBlock = Record<string, any> & { _type: string };

export interface CategoryRef { name: string; slug: string }

export interface EncyclopediaCategory {
  _id: string; _rev: string; slug: string; name: string;
  description?: string; seoDescription?: string; displayOrder?: number;
}

export interface EntrySource { title: string; url: string; publisher?: string }

export interface EncyclopediaEntry {
  _id: string; _rev: string; _updatedAt: string; publishedAt?: string;
  title: string; slug: string; previousSlugs: string[];
  shortDefinition: string;
  category: CategoryRef | null; categories: CategoryRef[];
  synonyms: string[];
  simpleExplanation: PortableBlock[]; howItWorks: PortableBlock[]; formulaMethod: PortableBlock[];
  workedExample: PortableBlock[]; interpretation: PortableBlock[]; realWorldApplications: PortableBlock[]; commonMistakes: PortableBlock[];
  faqs: { question: string; answer: string }[];
  relatedTools: string[];
  /** Optional citations. Each has a title and an http(s) link; publisher is optional. */
  sources: EntrySource[];
  /** Optional credit lines. `reviewedBy` and `reviewedOn` only exist together, and only when a real review is recorded. */
  author?: string; reviewedBy?: string; reviewedOn?: string;
  relatedConcepts: { _id: string; title: string; slug: string; shortDefinition?: string }[];
  seoTitle?: string; metaDescription?: string;
}

/** Everything the index, listings, cards, redirects and sitemap need. The heavy body (sections, FAQs) is NOT kept in
 *  memory: it is read from the on-disk document store only while an article page renders (see source.ts getEntryFull). */
export type EntryMeta = Omit<EncyclopediaEntry, 'simpleExplanation' | 'howItWorks' | 'formulaMethod' | 'workedExample' | 'interpretation' | 'realWorldApplications' | 'commonMistakes' | 'faqs' | 'sources'> & { faqCount: number; hasBody: boolean };

export interface Issue { id: string; slug?: string; level: 'exclude' | 'fix' | 'warn'; message: string }

export interface BuildReport {
  source: string;
  entriesInManifest: number;
  entriesLoaded: number;
  fetchedFromNetwork: number;
  servedFromCache: number;
  excluded: Issue[];
  fixed: Issue[];
  warnings: Issue[];
  categories: number;
  redirects: number;
  manifestHash: string;
  durationMs: number;
}

export interface EncyclopediaData {
  entries: EntryMeta[];
  categories: EncyclopediaCategory[];
  report: BuildReport;
}
