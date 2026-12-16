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
   * order. Takes `O(log N)` time in a tree set and linear time in a flat
   * set. A hash set takes average time linear in the number of elements with
   * an equivalent key, where C++ takes average constant time.
   *
   * Iterators stay valid, except the bucket iterators whose element a rehash
   * moves to another bucket, and except in a flat set, where each iterator at
   * or after the insertion position keeps its index, so it refers to another
   * element or lies at or past the end.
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
   * `hint` must be an iterator of this set in `[begin(), end()]` that was not
   * erased; otherwise the call can also throw {@link OutOfRange} or a native
   * `TypeError`. A `key` with a `next` method, such as an iterator, makes the
   * call insert the range `[hint, key)` and return `undefined` instead. The
   * call takes the time of `insert(key)`, plus, in a hash set given a new key,
   * time linear in the number of elements from `hint` to the end of a run of
   * equivalent keys that `hint` splits. A C++ `multiset` takes amortized
   * constant time when the element goes just before the hint. Iterators stay
   * valid, except the bucket iterators whose element a rehash moves to another
   * bucket, and except in a flat set, where each iterator at or after the
   * insertion position keeps its index, so it refers to another element or lies
   * at or past the end.
   *
   * @param hint Position the new element is suggested to precede.
   * @param key Element to insert.
   * @returns An iterator to the inserted element.
   * @throws {@link InvalidArgument} when the set is to insert the element
   * just before a position that belongs to another set or was erased from a
   * tree or hash set: `hint`, or in a hash multiset the end of the run of
   * equivalent keys that `hint` splits.
   */
  public insert(hint: IteratorT, key: Key): IteratorT;

  /**
   * Insert the elements of `[begin, end)`.
   *
   * Inserts each element as `insert(key)` does. As in C++, `[begin, end)` must
   * not lie in this set: a tree multiset can then loop forever, and a flat
   * multiset can insert elements other than those of the range. A flat set
   * takes `O(M (N + M))` time for `M` elements, where C++ `flat_multiset` takes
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
   * Transfer every element of `source` into this set.
   *
   * `source` must not be this set: merging a hash or flat multiset into itself
   * empties it, and merging a nonempty tree multiset into itself never returns.
   * This set inserts each element as `insert(key)` does and clears `source`, so
   * iterators to the transferred elements become invalid. C++ `multiset`
   * relinks the nodes instead, so those iterators refer into this set. C++
   * `unordered_multiset` also relinks them, but invalidates those iterators,
   * and C++ `flat_multiset` has no `merge()`. Costs one insertion per element
   * of `source`.
   *
   * @param source Set whose elements are transferred.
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
