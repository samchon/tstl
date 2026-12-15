//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { ITreeContainer } from "../../internal/container/associative/ITreeContainer";
import { SetContainer } from "./SetContainer";

/**
 * Interface of ordered sets, which traverse their keys in comparator order.
 *
 * @template Unique `true` when equivalent keys are unique, `false` when the
 * set permits them.
 * @template Source Derived set type.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface ITreeSet<
  Key,
  Unique extends boolean,
  Source extends ITreeSet<Key, Unique, Source, IteratorT, ReverseT>,
  IteratorT extends ITreeSet.Iterator<Key, Unique, Source, IteratorT, ReverseT>,
  ReverseT extends ITreeSet.ReverseIterator<
    Key,
    Unique,
    Source,
    IteratorT,
    ReverseT
  >,
> extends SetContainer<Key, Unique, Source, IteratorT, ReverseT>,
    ITreeContainer<Key, Key, Source, IteratorT, ReverseT, Key> {}

/**
 * Types of {@link ITreeSet}.
 */
export namespace ITreeSet {
  /**
   * Iterator over the elements of an ordered set.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type Iterator<
    Key,
    Unique extends boolean,
    SourceT extends ITreeSet<Key, Unique, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, Unique, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, Unique, SourceT, IteratorT, ReverseT>,
  > = SetContainer.Iterator<Key, Unique, SourceT, IteratorT, ReverseT>;

  /**
   * Reverse iterator over the elements of an ordered set.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type ReverseIterator<
    Key,
    Unique extends boolean,
    SourceT extends ITreeSet<Key, Unique, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, Unique, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, Unique, SourceT, IteratorT, ReverseT>,
  > = SetContainer.ReverseIterator<Key, Unique, SourceT, IteratorT, ReverseT>;
}
