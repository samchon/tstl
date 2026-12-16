//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IBidirectionalIterator } from "../../../iterator/IBidirectionalIterator";
import { Comparator } from "../../functional/Comparator";

/**
 * Test whether an element sorts strictly between a hint and its predecessor.
 *
 * Such an element keeps an ordered container sorted when inserted just
 * before the hint. An element equivalent to either neighbor fails the test.
 *
 * @param source Ordered container of the hint.
 * @param hint Position to insert before.
 * @param elem Element to insert.
 * @returns Whether the element follows the predecessor of `hint`, if any, and
 * precedes `hint`, unless `hint` is `end()`.
 */
export function _Emplacable<
  Elem,
  IteratorT extends Readonly<IBidirectionalIterator<Elem, IteratorT>>,
>(
  source: {
    begin(): IteratorT;
    end(): IteratorT;
    value_comp(): Comparator<Elem>;
  },
  hint: IteratorT,
  elem: Elem,
): boolean {
  // A VECTOR'S BEGIN HAS NO PREDECESSOR, SO COMPARE WITH BEGIN, NOT END
  return (
    (hint.equals(source.begin()) ||
      source.value_comp()(hint.prev().value, elem)) &&
    (hint.equals(source.end()) || source.value_comp()(elem, hint.value))
  );
}
