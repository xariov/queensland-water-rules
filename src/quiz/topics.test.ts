import { describe, expect, it } from 'vitest';
import { isRecordedSource } from './recordedSources.ts';
import { topics } from './topics.ts';

/**
 * A workbook reference names one section ('BoatSafe workbook s4.14') or a
 * range of them ('BoatSafe workbook s5.3 to s5.8'). Returns the sections
 * it names, both ends for a range, or undefined if it names none, as a
 * bare 'BoatSafe workbook' or a whole chapter ('BoatSafe workbook s5')
 * does.
 */
function workbookSections(reference: string): string[] | undefined {
  const match = /^BoatSafe workbook (s\d+\.\d+)(?: to (s\d+\.\d+))?$/.exec(reference);
  return match?.slice(1).filter((section) => section !== undefined);
}

const topic = (id: string) => topics.find((candidate) => candidate.id === id);

describe('topic source references', () => {
  it('reads a workbook reference as the sections it names', () => {
    expect(workbookSections('BoatSafe workbook s4.14')).toEqual(['s4.14']);
    expect(workbookSections('BoatSafe workbook s5.3 to s5.8')).toEqual(['s5.3', 's5.8']);
    expect(workbookSections('BoatSafe workbook s5')).toBeUndefined();
    expect(workbookSections('BoatSafe workbook')).toBeUndefined();
  });

  it('names only workbook sections the knowledge base cites', () => {
    for (const { id, sourceRefs } of topics) {
      for (const reference of sourceRefs.filter((source) => /workbook/i.test(source))) {
        const sections = workbookSections(reference);
        expect(sections, `${id}: '${reference}' names no workbook section`).toBeDefined();
        for (const section of sections ?? []) {
          expect(isRecordedSource(`Workbook ${section}`), `${id}: '${reference}'`).toBe(true);
        }
      }
    }
  });

  it('grounds water limits in TOMSR Schedules 7 and 8, not Schedule 2', () => {
    // Knowledge base section 5: Schedule 7 describes partially smooth
    // waters and Schedule 8 smooth waters.
    const sourceRefs = topic('water-limits')?.sourceRefs;
    expect(sourceRefs).toEqual(expect.arrayContaining(['TOMSR Sch 7', 'TOMSR Sch 8']));
    expect(sourceRefs).not.toContain('TOMSR Sch 2');
  });
});
