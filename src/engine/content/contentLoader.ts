import {
  EntityContent,
  ToolContent,
  CognitiveGameContent,
  toolToToolSeoData,
  gameToGameSeoData,
  GameSeoData,
  isToolContent,
  isGameContent,
} from '../../types/content/index';
import { RecordProvenance } from './recordWriter';
import { ToolSeoData } from '../../types/seo';
import {
  RAW_TOOL_SEO_DATA_MAP,
  createFallbackToolSeoData,
  registerGeneratedContentResolver,
} from '../../data/sampleToolSeoData';

/**
 * Record file container representing the on-disk JSON structure.
 */
export interface ContentRecordFile {
  provenance: RecordProvenance;
  content: EntityContent;
}

// In-memory indexes populated at initialization
const recordsById = new Map<string, EntityContent>();
const provenanceById = new Map<string, RecordProvenance>();

// Static Vite build-time glob discovery: loads all generated content JSON files eagerly
const contentModules = import.meta.glob('/content/**/*.json', { eager: true }) as Record<
  string,
  any
>;

// Index all loaded records by entity id
for (const [filePath, mod] of Object.entries(contentModules)) {
  const data = (mod && typeof mod === 'object' && 'default' in mod ? mod.default : mod) as
    | ContentRecordFile
    | undefined;

  if (data && data.content && data.content.id) {
    recordsById.set(data.content.id, data.content);
    if (data.provenance) {
      provenanceById.set(data.content.id, data.provenance);
    }
  }
}

/**
 * Returns whether a verified, generated content record exists for the given ID.
 */
export function hasGeneratedRecord(id: string): boolean {
  return recordsById.has(id);
}

/**
 * Retrieves the raw generated EntityContent record by ID, or null if not yet generated.
 */
export function getEntityContent(id: string): EntityContent | null {
  return recordsById.get(id) || null;
}

/**
 * Retrieves provenance metadata for a generated record by ID.
 */
export function getRecordProvenance(id: string): RecordProvenance | null {
  return provenanceById.get(id) || null;
}

/**
 * Retrieves a tool's content record (Calculator, Generator, or Developer Utility), or null.
 */
export function getToolContent(toolId: string): ToolContent | null {
  const entity = recordsById.get(toolId);
  if (entity && isToolContent(entity)) {
    return entity;
  }
  return null;
}

/**
 * Retrieves a cognitive game's content record, or null.
 */
export function getGameContent(gameId: string): CognitiveGameContent | null {
  const entity = recordsById.get(gameId);
  if (entity && isGameContent(entity)) {
    return entity;
  }
  return null;
}

/**
 * Retrieves generated ToolSeoData for a tool, adapted through the 10-section tool adapter.
 * Returns null if the tool does not yet have a generated content record.
 */
export function getGeneratedToolSeoData(toolId: string): ToolSeoData | null {
  const toolContent = getToolContent(toolId);
  if (toolContent) {
    return toolToToolSeoData(toolContent);
  }
  return null;
}

/**
 * Complete Tool SEO Data Resolver:
 * 1. Checks if a high-fidelity generated CIS record exists for this tool.
 * 2. If not, checks if a hand-crafted static record exists in RAW_TOOL_SEO_DATA_MAP.
 * 3. If neither exists, generates a deterministic authority fallback via createFallbackToolSeoData.
 *
 * Guarantees 100% of QuickForma's 511 tools render authority educational content
 * without layout shifts or runtime errors, transitioning smoothly as records are generated.
 */
export function getToolSeoDataWithFallback(toolId: string): ToolSeoData {
  // Priority 1: High-fidelity generated CIS content
  const generated = getGeneratedToolSeoData(toolId);
  if (generated) {
    return generated;
  }

  // Priority 2: Existing static pSEO data
  if (toolId in RAW_TOOL_SEO_DATA_MAP) {
    return RAW_TOOL_SEO_DATA_MAP[toolId];
  }

  // Priority 3: Deterministic authority fallback
  return createFallbackToolSeoData(toolId);
}

/**
 * Retrieves generated GameSeoData for a cognitive game, adapted through the dedicated game adapter.
 * Returns null if the game does not yet have a generated content record.
 */
export function getGeneratedGameSeoData(gameId: string): GameSeoData | null {
  const gameContent = getGameContent(gameId);
  if (gameContent) {
    return gameToGameSeoData(gameContent);
  }
  return null;
}

/**
 * Returns a list of all entity IDs with verified generated records currently on disk.
 */
export function getAllGeneratedEntityIds(): string[] {
  return Array.from(recordsById.keys());
}

/**
 * Returns an audit summary of the currently loaded generated records.
 */
export function getGeneratedRecordsSummary(): {
  total: number;
  tools: number;
  games: number;
  entityIds: string[];
} {
  let tools = 0;
  let games = 0;
  for (const content of recordsById.values()) {
    if (content.entityKind === 'tool') tools++;
    else if (content.entityKind === 'game') games++;
  }
  return {
    total: recordsById.size,
    tools,
    games,
    entityIds: Array.from(recordsById.keys()),
  };
}

// Register the CIS resolver into sampleToolSeoData's fallback proxy
registerGeneratedContentResolver(getGeneratedToolSeoData);

