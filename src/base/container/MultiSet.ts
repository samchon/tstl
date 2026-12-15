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
 * Base class for sets that permit multiple elements with equivalent keys.
 *
 * Elements with equivalent keys are adjacent in traversal order, in the order
 * of their insertion.
 *
 * @template Source Derived set type.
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
   * Insert an element after the elements with equivalent keys.
   *
   * A tree or flat set inserts the element at its sorted position. A hash set
   * appends an element without an equivalent key to the end of the traversal
   * order. Takes `O(log N)` time in tree sets, linear time in flat sets, and
   * average constant, worst-case linear time in hash sets.
   *
   * Iterators of tree and hash sets stay valid, but a rehash invalidates the
   * bucket iterators whose element moves to another bucket. In a flat set,
   * the elements from the insertion position on move one position toward the
   * end, so the iterators there refer to other elements.
   *
   * @param key Element to insert.
   * @returns An iterator to the inserted element.
   */
  public insert(key: Key): IteratorT;

  /**
   * Insert an element, placing it before `hint` when the order allows.
   *
   * A tree or flat set inserts before `hint` when the key sorts strictly
   * between the predecessor of `hint` and `hint`, and otherwise inserts as
   * `insert(key)` does. A C++ `multiset` inserts as close before `hint` as the
   * order allows, which includes positions among equivalent elements.
   *
   * A hash set inserts an element with an equivalent key after the last such
   * element, ignoring `hint`. It inserts any other element before `hint` in
   * traversal order. When `hint` and its predecessor have equivalent keys, it
   * inserts after their run of equivalent elements instead.
   *
   * The call takes the time of `insert(key)`. A C++ `multiset` takes
   * amortized constant time when the element goes just before the hint.
   *
   * @param hint Position before which to insert the element.
   * @param key Element to insert.
   * @returns An iterator to the inserted element.
   * @throws {@link InvalidArgument} when the set inserts at a `hint` that
   * belongs to another set or was erased from a tree or hash set.
   */
  public insert(hint: IteratorT, key: Key): IteratorT;

  /**
   * Insert the elements of `[begin, end)`.
   *
   * Inserts each element as `insert(key)` does. A flat set takes
   * `O(M (N + M))` time for M elements, where C++ `flat_multiset` takes
   * `O(N + M log M)`.
   *
   * @param begin Start of the range.
   * @param end End of the range.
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
  /**
   * Test whether two keys are equivalent.
   *
   * @param x First key.
   * @param y Second key.
   */
  protected abstract _Key_eq(x: Key, y: Key): boolean;

  /**
   * Erase the run of elements with a key equivalent to `key`.
   *
   * @param key Key to search for.
   * @returns The number of erased elements.
   */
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
   * Move every element of `source` into this set.
   *
   * Inserts each element as `insert(key)` does, then clears `source`. C++
   * relinks the moved nodes, so their iterators stay valid and refer into
   * this set. Here the iterators to the elements of `source` are invalidated.
   *
   * @param source Set to move the elements from.
   */
  public merge(source: Source): void {
    this.insert(source.begin(), source.end());
    source.clear();
  }
}

/**
 * Types of {@link MultiSet}.
 */
export namespace MultiSet {
  /**
   * Iterator over the elements of a multiset.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type Iterator<
    Key,
    SourceT extends MultiSet<Key, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, SourceT, IteratorT, ReverseT>,
  > = SetContainer.Iterator<Key, false, SourceT, IteratorT, ReverseT>;

  /**
   * Reverse iterator over the elements of a multiset.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type ReverseIterator<
    Key,
    SourceT extends MultiSet<Key, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, SourceT, IteratorT, ReverseT>,
  > = SetContainer.ReverseIterator<Key, false, SourceT, IteratorT, ReverseT>;
}
