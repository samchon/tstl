//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { equal_to } from "../../../functional/equal_to";
import { hash } from "../../../functional/hash";
import { IForwardIterator } from "../../../iterator/IForwardIterator";
import { BinaryPredicator } from "../../functional/BinaryPredicator";
import { Hasher } from "../../functional/Hasher";
import { IAssociativeConstructible } from "./IAssociativeConstructible";
import { _Associative_arguments } from "./_Associative_arguments";
import { _Construct_associative } from "./_Construct_associative";

/**
 * Resolve the constructor overload of a hashed container, and fill it.
 *
 * @param target Container under construction.
 * @param Source Class of the containers the copy constructor accepts.
 * @param args Arguments of the constructor.
 * @param initialize Set up the empty container with the hash function and
 * the equivalence predicate, which default to {@link hash} and
 * {@link equal_to}.
 */
export function _Construct_hash<
  Key,
  Elem,
  SourceT extends IAssociativeConstructible<Elem, IteratorT> & {
    hash_function(): Hasher<Key>;
    key_eq(): BinaryPredicator<Key>;
  },
  IteratorT extends Readonly<IForwardIterator<Elem, IteratorT>>,
>(
  target: SourceT,
  Source: abstract new (...args: never[]) => SourceT,
  args: _Associative_arguments<
    Elem,
    SourceT,
    [hash?: Hasher<Key>, equal?: BinaryPredicator<Key>]
  >,
  initialize: (hasher: Hasher<Key>, equal: BinaryPredicator<Key>) => void,
): void {
  _Construct_associative(
    target,
    Source,
    args,
    (
      container: SourceT,
    ): [hash: Hasher<Key>, equal: BinaryPredicator<Key>] => [
      container.hash_function(),
      container.key_eq(),
    ],
    (
      hasher: Hasher<Key> = hash,
      equal: BinaryPredicator<Key> = equal_to,
    ): void => initialize(hasher, equal),
  );
}
