import { describe, expect, it } from 'vitest';
import { TOMSR_URL, provisionUrl, tomsrCitation } from './citations.ts';

const ACT_URL = 'https://www.legislation.qld.gov.au/view/whole/html/inforce/current/act-1994-014';

describe('provisionUrl', () => {
  it('links to a section of an Act', () => {
    expect(provisionUrl(ACT_URL, 'section', '125')).toBe(`${ACT_URL}#sec.125`);
  });

  it('keeps a section number letter suffix', () => {
    expect(provisionUrl(TOMSR_URL, 'section', '23A')).toBe(`${TOMSR_URL}#sec.23A`);
  });

  it('links to a schedule of a regulation', () => {
    expect(provisionUrl(TOMSR_URL, 'schedule', '1')).toBe(
      'https://www.legislation.qld.gov.au/view/whole/html/inforce/current/sl-2016-0154#sch.1',
    );
  });
});

describe('tomsrCitation', () => {
  it('links to the cited section of the regulation', () => {
    expect(tomsrCitation('24', 'wearing lifejackets')).toEqual({
      reference: 'Transport Operations (Marine Safety) Regulation 2016, section 24 (wearing lifejackets)',
      url: `${TOMSR_URL}#sec.24`,
    });
  });
});
