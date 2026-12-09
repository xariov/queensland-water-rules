/** Builders for the rule citations shown under every answer. */

import type { Citation } from './model.ts';

export const TOMSR_URL =
  'https://www.legislation.qld.gov.au/view/whole/html/inforce/current/sl-2016-0154';

export const COLREGS_URL =
  'https://www.amsa.gov.au/safety-navigation/navigating-coastal-waters/international-regulations-preventing-collisions-sea';

/** The anchor legislation.qld.gov.au gives each kind of provision: #sec.24, #sch.1. */
const PROVISION_ANCHORS = { section: 'sec', schedule: 'sch' } as const;

/**
 * Links to one section or schedule of a Queensland Act or regulation, given
 * its whole in-force page on legislation.qld.gov.au, so the reader lands on
 * the provision instead of the top of the Act. A section number may carry a
 * letter suffix, such as 23A.
 */
export function provisionUrl(
  actUrl: string,
  provision: keyof typeof PROVISION_ANCHORS,
  number: string,
): string {
  return `${actUrl}#${PROVISION_ANCHORS[provision]}.${number}`;
}

/** Transport Operations (Marine Safety) Regulation 2016, linked to the cited section. */
export function tomsrCitation(section: string, title: string): Citation {
  return {
    reference: `Transport Operations (Marine Safety) Regulation 2016, section ${section} (${title})`,
    url: provisionUrl(TOMSR_URL, 'section', section),
  };
}

/** International Regulations for Preventing Collisions at Sea 1972. */
export function colregsCitation(rule: string, title: string): Citation {
  return {
    reference: `COLREGS, rule ${rule} (${title})`,
    url: COLREGS_URL,
  };
}

/** A Maritime Safety Queensland guidance page. */
export function msqCitation(title: string, url: string): Citation {
  return { reference: `Maritime Safety Queensland: ${title}`, url };
}

export const msqLifejackets = msqCitation(
  'lifejacket laws',
  'https://www.msq.qld.gov.au/safety/lifejackets',
);

export const msqSpeedLimits = msqCitation(
  'speed limits',
  'https://www.msq.qld.gov.au/waterways/speed-limits',
);

export const msqPwc = msqCitation(
  'personal watercraft',
  'https://www.msq.qld.gov.au/safety/personal-watercraft',
);

export const msqSafetyEquipment = msqCitation(
  'safety equipment for recreational ships',
  'https://www.msq.qld.gov.au/safety/safety-equipment-recreational-ships',
);

export const msqBuoyage = msqCitation(
  'beacons, buoys and marks',
  'https://www.msq.qld.gov.au/waterways/beacons-buoys-and-marks',
);

export const msqWaterLimits = msqCitation(
  'water limits maps',
  'https://www.msq.qld.gov.au/waterways/water-limit-maps',
);
