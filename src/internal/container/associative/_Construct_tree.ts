//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { less } from "../../../functional/less";
import { IForwardIterator } from "../../../iterator/IForwardIterator";
import { Comparator } from "../../functional/Comparator";
import { IAssociativeConstructible } from "./IAssociativeConstructible";
import { _Associative_arguments } from "./_Associative_arguments";
import { _Construct_associative } from "./_Construct_associative";

/**
 * Resolve the constructor overload of an ordered container, and fill it.
 *
 * @param target Container under construction.
 * @param Source Class of the containers the copy constructor accepts.
 * @param args Arguments of the constructor.
 * @param initialize Set up the empty container with the comparator, which
 * defaults to {@link less}.
 */
export function _Construct_tree<
  Key,
  Elem,
  SourceT extends IAssociativeConstructible<Elem, IteratorT> & {
    key_comp(): Comparator<Key>;
  },
  IteratorT extends Readonly<IForwardIterator<Elem, IteratorT>>,
>(
  target: SourceT,
  Source: abstract new (...args: never[]) => SourceT,
  args: _Associative_arguments<Elem, SourceT, [comp?: Comparator<Key>]>,
  initialize: (comp: Comparator<Key>) => void,
): void {
  _Construct_associative(
    target,
    Source,
    args,
    (container: SourceT): [comp: Comparator<Key>] => [container.key_comp()],
    (comp: Comparator<Key> = less): void => initialize(comp),
  );
}
