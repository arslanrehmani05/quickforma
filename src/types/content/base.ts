/**
 * Base Content Schema shared across all 543 QuickForma entities (511 tools + 32 games).
 * Encapsulates core identity, generation metadata, At-a-Glance summary, features,
 * instructions, FAQs, SEO/AEO metadata, search intent, and limitations.
 */

export type EntityKind = 'tool' | 'game';

export type ContentType = 'calculator' | 'generator' | 'developer_utility' | 'cognitive_game';

export type GenerationStatus = 'pending' | 'draft' | 'generated' | 'reviewed' | 'published';

export type SearchIntent = 'informational' | 'transactional' | 'commercial' | 'navigational';

export interface AtAGlanceMetric {
  label: string;
  value: string;
  iconName?: string;
}

export interface AtAGlanceSummary {
  categoryLabel: string;
  bestFor: string;
  privacy: string;
  timeRequired: string;
  cost: string;
  lastUpdated: string;
  customMetrics?: AtAGlanceMetric[];
}

export interface EntityOverview {
  whatItDoes: string;
  whoShouldUseIt: string;
  whenToUseIt: string;
  whyItIsUseful: string;
}

export interface KeyFeature {
  title: string;
  description: string;
  iconName?: string;
}

export interface HowToStep {
  stepNumber: number;
  title: string;
  instruction: string;
  tip?: string;
}

export interface FAQItem {
  question: string;
  /** Direct, snippet-ready answer (40–60 words) optimized for search/AEO ingestion */
  directAnswer: string;
  /** Detailed expanded explanation or additional context */
  expandedAnswer?: string;
}

export interface SEOMetadata {
  title: string;
  description: string;
  keywords: string[];
  /** Target search queries this entity answers */
  targetQueries?: string[];
  canonicalUrl?: string;
}

export interface EvidenceReference {
  title: string;
  sourceUrl?: string;
  description?: string;
}

export interface BaseEntityContent {
  /** Unique stable identifier matching catalog ID */
  id: string;
  /** Human-readable title */
  name: string;
  /** Top-level kind: tool or game */
  entityKind: EntityKind;
  /** Specific content variant schema */
  contentType: ContentType;
  /** Content schema specification version */
  schemaVersion: string; // e.g. "1.0.0"
  /** Content lifecycle state */
  generationStatus: GenerationStatus;
  /** Deterministic generation identifier */
  generationId: string;
  /** Deterministic file path / storage key for this content record */
  recordKey: string;
  /** Primary category */
  category: string;
  /** Task-level subcategory */
  subcategory?: string;
  /** Strategic business pillar or cognitive domain */
  pillar: string;
  /** Primary topic treated by this entity */
  primaryTopic: string;
  /** Search intent */
  searchIntent?: SearchIntent;
  /** Key domain terminology */
  relevantTerminology?: string[];
  /** Summary direct answer for answer engine snippet extraction */
  summaryDirectAnswer?: string;
  /** SEO and metadata */
  seo: SEOMetadata;
  /** At a glance summary metadata */
  atAGlance: AtAGlanceSummary;
  /** 4-pillar narrative overview */
  overview: EntityOverview;
  /** Core feature bullet points */
  keyFeatures: KeyFeature[];
  /** Step-by-step instructions */
  howToUse: {
    steps: HowToStep[];
  };
  /** Frequently asked questions */
  faqs: FAQItem[];
  /** Honest factual limitations and disclaimers */
  limitationsAndDisclaimers: string[];
  /** Cross-linking to related tool or game IDs */
  relatedEntityIds: string[];
  /** Optional citations, standards, or evidence references */
  evidenceReferences?: EvidenceReference[];
  /** Content freshness */
  lastUpdated: string;
}
