//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { _Insert_arguments } from "../../internal/container/associative/_Insert_arguments";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { SetContainer } from "./SetContainer";

/**
 * Base class for sets that allow multiple equivalent keys.
 *
 * @template Key Key type
 * @template T Mapped type
 * @template Source Derived type extending this {@link MultiSet}
 * @template IteratorT Iterator type
 * @template ReverseT Reverse iterator type
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class MultiSet<
  Key,
  Source extends MultiSet<Key, Source, IteratorT, ReverseT>,
  IteratorT extends MultiSet.Iterator<Key, Source, IteratorT, ReverseT>,
  ReverseT extends MultiSet.ReverseIterator<Key, Source, IteratorT, ReverseT>,
> extends SetContainer<Key, false, Source, IteratorT, ReverseT> {
  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert the supplied element.
   *
   * @param key Element to insert.
   * @returns An iterator to the inserted element.
   */
  public insert(key: Key): IteratorT;

  /**
   * Insert an element using the supplied position as a hint.
   *
   * @param hint Suggested position for the insertion.
   * @param key Element to insert.
   * @returns An iterator to the inserted element.
   */
  public insert(hint: IteratorT, key: Key): IteratorT;

  /**
   * Insert the elements in the half-open input range.
   *
   * @param begin Iterator to the first element.
   * @param end Past-the-end iterator of the input range.
   */
  public insert<
    InputIterator extends Readonly<IForwardIterator<Key, InputIterator>>,
  >(begin: InputIterator, end: InputIterator): void;

  public insert(
    ...args: _Insert_arguments<Key, IteratorT>
  ): IteratorT | undefined {
    // AN OVERLOAD IMPLEMENTATION IS NOT CALLABLE, SO RESTORE ITS SIGNATURE
    return (
      super.insert as (
        ...args: _Insert_arguments<Key, IteratorT>
      ) => IteratorT | undefined
    )(...args);
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  protected abstract _Key_eq(x: Key, y: Key): boolean;

  protected _Erase_by_val(key: Key): number {
    const first: IteratorT = this.find(key);
    if (first.equals(this.end())) return 0;

    let last: IteratorT = first.next();
    let ret: number = 1;

    while (!last.equals(this.end()) && this._Key_eq(key, last.value)) {
      last = last.next();
      ++ret;
    }
    this._Erase_by_range(first, last);
    return ret;
  }

  /* ---------------------------------------------------------
        UTILITY
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public merge(source: Source): void {
    this.insert(source.begin(), source.end());
    source.clear();
  }
}

/**
 * Type utilities for MultiSet.
 */
export namespace MultiSet {
  /**
   * Iterator over the elements of `MultiSet`.
   *
   * @author Jenogho Nam <http://samchon.org>
   */
  export type Iterator<
    Key,
    SourceT extends MultiSet<Key, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, SourceT, IteratorT, ReverseT>,
  > = SetContainer.Iterator<Key, false, SourceT, IteratorT, ReverseT>;

  /**
   * Iterator for reverse traversal of `MultiSet`.
   *
   * @author Jenogho Nam <http://samchon.org>
   */
  export type ReverseIterator<
    Key,
    SourceT extends MultiSet<Key, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, SourceT, IteratorT, ReverseT>,
  > = SetContainer.ReverseIterator<Key, false, SourceT, IteratorT, ReverseT>;
}
