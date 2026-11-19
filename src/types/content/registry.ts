import { ContentType, EntityKind } from './base.ts';

export interface EntityRegistration {
  /** Unique stable entity identifier */
  id: string;
  /** Entity display name */
  name: string;
  /** Primary kind: tool or game */
  entityKind: EntityKind;
  /** Content variant schema */
  contentType: ContentType;
  /** Schema specification version */
  schemaVersion: string;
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
}

export interface EntityRegistryStats {
  totalEntities: number;
  totalTools: number;
  totalGames: number;
  byContentType: {
    calculator: number;
    generator: number;
    developer_utility: number;
    cognitive_game: number;
  };
}

