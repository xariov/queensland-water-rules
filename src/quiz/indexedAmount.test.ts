import { describe, expect, it } from 'vitest';
import { statesIndexedAmount } from './indexedAmount.ts';

describe('statesIndexedAmount', () => {
  it('matches a dollar amount or penalty units', () => {
    for (const text of ['Fines start at $333.', 'A $ 50 fee applies.', 'The maximum is 20 penalty units.', 'One Penalty Unit']) {
      expect(statesIndexedAmount(text), text).toBe(true);
    }
  });

  it('matches nothing else', () => {
    for (const text of ['Prices are in $ only.', 'Keep 50 m away.', 'The penalty is a fine.', 'You can be fined on the spot.']) {
      expect(statesIndexedAmount(text), text).toBe(false);
    }
  });
});
