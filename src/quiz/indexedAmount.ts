/**
 * Licence fees, fines and penalty units index every 1 July, so nothing the
 * app teaches may state one (docs/authoring-guide.md, "Indexed amounts are
 * never the tested fact"). Tests run this check over questions, study path
 * key points and practical day items.
 */

const INDEXED_AMOUNT = /\$\s*\d|penalty units?\b/i;

/** Whether the text states an indexed amount: a dollar amount or penalty units. */
export function statesIndexedAmount(text: string): boolean {
  return INDEXED_AMOUNT.test(text);
}
