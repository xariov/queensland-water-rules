import { describe, expect, it } from 'vitest';
import { sharedQuestionId, shareUrl } from './shareLink.ts';

describe('share links', () => {
  it('decodes an encoded question id', () => {
    expect(sharedQuestionId('#q=give%20way%2F3')).toBe('give way/3');
    expect(sharedQuestionId('#q=lights-012')).toBe('lights-012');
  });

  it('returns null for a hash without a question id', () => {
    expect(sharedQuestionId('')).toBeNull();
    expect(sharedQuestionId('#')).toBeNull();
    expect(sharedQuestionId('#top')).toBeNull();
    expect(sharedQuestionId('#q=')).toBeNull();
  });

  it('returns null instead of throwing for a malformed encoding', () => {
    expect(sharedQuestionId('#q=%E0%A4%A')).toBeNull();
    expect(sharedQuestionId('#q=100%')).toBeNull();
  });

  it('builds a link that round-trips back to the question id', () => {
    const id = 'night lights/rare & odd?#1';
    const url = shareUrl('https://example.org', '/queensland-water-rules/', id);
    expect(url.startsWith('https://example.org/queensland-water-rules/#q=')).toBe(true);
    expect(sharedQuestionId(new URL(url).hash)).toBe(id);
  });
});
