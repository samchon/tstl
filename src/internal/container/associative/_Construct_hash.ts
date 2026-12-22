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
 * Resolve the constructor overload of a hash container, and fill it.
 *
 * A copy also takes the maximum load factor of the copied container.
 *
 * @param target Container under construction.
 * @param Source Class of the containers the copy constructor accepts.
 * @param args Arguments of the constructor.
 * @param initialize Set up the empty container with the hash function and
 * the equivalence relation, which default to {@link hash} and
 * {@link equal_to}.
 */
export function _Construct_hash<
  Key,
  Elem,
  SourceT extends IAssociativeConstructible<Elem, IteratorT> & {
    hash_function(): Hasher<Key>;
    key_eq(): BinaryPredicator<Key>;
    max_load_factor(): number;
    max_load_factor(z: number): void;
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
  let load: number | undefined;
  _Construct_associative(
    target,
    Source,
    args,
    (container: SourceT): [hash: Hasher<Key>, equal: BinaryPredicator<Key>] => {
      load = container.max_load_factor();
      return [container.hash_function(), container.key_eq()];
    },
    (
      hasher: Hasher<Key> = hash,
      equal: BinaryPredicator<Key> = equal_to,
    ): void => {
      initialize(hasher, equal);
      if (load !== undefined) target.max_load_factor(load);
    },
  );
}
