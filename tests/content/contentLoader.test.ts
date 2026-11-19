import { describe, it, expect } from 'vitest';
import {
  hasGeneratedRecord,
  getEntityContent,
  getRecordProvenance,
} from '../../src/engine/content/contentLoader';

describe('Content Loader Unit Tests', () => {
  it('correctly reports presence of generated records', () => {
    expect(hasGeneratedRecord('freelance-hourly-rate-calculator')).toBe(true);
    expect(hasGeneratedRecord('non-existent-tool-xyz')).toBe(false);
  });

  it('retrieves provenance metadata correctly', () => {
    const prov = getRecordProvenance('freelance-hourly-rate-calculator');
    expect(prov).not.toBeNull();
    expect(prov?.provider).toBe('antigravity_agent');
    expect(prov?.model).toBe('antigravity-gemini');
    expect(prov?.isDevelopmentMock).toBe(false);
    expect(prov?.sourceFingerprints.length).toBeGreaterThanOrEqual(1);
  });

  it('retrieves raw entity content correctly', () => {
    const content = getEntityContent('nda-template-generator');
    expect(content).not.toBeNull();
    expect(content?.entityKind).toBe('tool');
    expect(content?.contentType).toBe('generator');
  });
});
