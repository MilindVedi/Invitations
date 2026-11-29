import { LegalChangeKind, LegalDocumentType } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import { INITIAL_DOCUMENTS } from './initial-documents';
import { contentHash, documentTypeFrom, nextVersion, normaliseSections, versionOrder } from './legal-document';

describe('legal documents', () => {
  it('numbers versions: first 1.0, minor 1.x, major (x+1).0', () => {
    expect(nextVersion(null, LegalChangeKind.MINOR)).toBe('1.0');
    expect(nextVersion('1.0', LegalChangeKind.MINOR)).toBe('1.1');
    expect(nextVersion('1.9', LegalChangeKind.MINOR)).toBe('1.10');
    expect(nextVersion('1.10', LegalChangeKind.MAJOR)).toBe('2.0');
  });

  it('orders 1.10 after 1.9, which string order gets wrong', () => {
    expect(versionOrder('1.10')).toBeGreaterThan(versionOrder('1.9'));
    expect(versionOrder('2.0')).toBeGreaterThan(versionOrder('1.99'));
  });

  it('hashes the visible text only, so whitespace noise is not a new version', () => {
    const a = normaliseSections([{ id: 'one', heading: ' Heading ', body: 'Line\r\n\r\nNext ' }]);
    const b = normaliseSections([{ id: 'other-id', heading: 'Heading', body: 'Line\n\nNext' }]);
    expect(contentHash('T', a)).toBe(contentHash('T', b));
    expect(contentHash('T', a)).not.toBe(contentHash('T2', a));
  });

  it('reads document types from URLs in either case', () => {
    expect(documentTypeFrom('terms')).toBe(LegalDocumentType.TERMS);
    expect(documentTypeFrom('CONTACT')).toBe(LegalDocumentType.CONTACT);
    expect(documentTypeFrom('cookies')).toBeNull();
  });

  it('ships a first version of every document, with unique slug ids and no HTML', () => {
    for (const type of Object.values(LegalDocumentType)) {
      const doc = INITIAL_DOCUMENTS[type];
      expect(doc.sections.length).toBeGreaterThan(0);
      const ids = doc.sections.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const s of doc.sections) {
        expect(s.id).toMatch(/^[a-z0-9][a-z0-9-]{0,63}$/);
        expect(s.body).not.toMatch(/<[a-z/][^>]*>/i);
        expect(s.body.trim().length).toBeGreaterThan(0);
      }
    }
  });
});
