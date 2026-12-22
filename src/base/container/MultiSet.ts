//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { ScatteredEquivalents } from "../../internal/container/associative/ScatteredEquivalents";
import { _Insert_arguments } from "../../internal/container/associative/_Insert_arguments";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { SetContainer } from "./SetContainer";

/**
 * Base class for sets that permit multiple elements with equivalent keys.
 *
 * In a tree or flat set, elements with equivalent keys are adjacent in
 * traversal order, in the order of their insertion. A hash set appends a
 * plain insertion and places a hinted one at the hint, so such elements can be
 * apart.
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
   * Insert an element.
   *
   * A tree or flat set inserts the element at its sorted position, after the
   * elements with equivalent keys. A hash set appends it to the end of the
   * traversal order. Takes `O(log N)` time in a tree set, linear time in a
   * flat set, and average constant time in a hash set.
   *
   * Iterators stay valid, except that bucket iterators stop following their
   * bucket after a rehash, and except in a flat set, where each iterator at or
   * after the insertion position keeps its index, so it refers to another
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
   * A hash set inserts the element before `hint` in traversal order, or before
   * the element of `hint` when it is a bucket iterator. The end of a bucket
   * stands for `end()`.
   *
   * `hint` must be an iterator of this set in `[begin(), end()]` that was not
   * erased; otherwise the call can also throw {@link OutOfRange} or a native
   * `TypeError`. A `key` with a `next` method, such as an iterator, makes the
   * call insert the range `[hint, key)` and return `undefined` instead. The
   * call takes the time of `insert(key)`, except that a tree set takes
   * amortized constant time when the key sorts strictly between the predecessor
   * of `hint` and `hint`. Iterators stay valid, except that bucket iterators
   * stop following their bucket after a rehash, and except in a flat set, where
   * each iterator at or after the insertion position keeps its index, so it
   * refers to another element or lies at or past the end.
   *
   * @param hint Position the new element is suggested to precede.
   * @param key Element to insert.
   * @returns An iterator to the inserted element.
   * @throws {@link InvalidArgument} when the set is to insert the element
   * just before a `hint` that belongs to another set or was erased from a tree
   * or hash set.
   */
  public insert(hint: IteratorT, key: Key): IteratorT;

  /**
   * Insert the elements of `[begin, end)`.
   *
   * Inserts each of the `M` elements as `insert(key)` does. A tree set takes
   * constant time for each one that belongs at the end. A flat set takes
   * `O(N + M log(N + M))` time, where C++ `flat_multiset` takes
   * `O(N + M log M)`. As in C++, `[begin, end)` must not lie in this set: a
   * tree multiset can then loop forever.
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
   * Erase the elements with a key equivalent to `key`.
   *
   * Erases the run of such elements that starts at `find(key)`. A hash set
   * repeats it until `find(key)` returns `end()`, as its equivalent elements
   * can be apart.
   *
   * @param key Key to search for.
   * @returns The number of erased elements.
   */
  protected _Erase_by_val(key: Key): number {
    let ret: number = 0;
    do {
      const first: IteratorT = this.find(key);
      if (first.equals(this.end())) break;

      let last: IteratorT = first.next();
      ++ret;

      while (!last.equals(this.end()) && this._Key_eq(key, last.value)) {
        last = last.next();
        ++ret;
      }
      this._Erase_by_range(first, last);
    } while (ScatteredEquivalents.has(this));
    return ret;
  }

  /* ---------------------------------------------------------
        UTILITY
    --------------------------------------------------------- */
  /**
   * Transfer every element of `source` into this set.
   *
   * Merging this set into itself does nothing. Otherwise, this set inserts
   * each element as `insert(key)` does and clears `source`, so iterators to
   * the transferred elements become invalid. C++ `multiset`
   * relinks the nodes instead, so those iterators refer into this set. C++
   * `unordered_multiset` also relinks them, but invalidates those iterators,
   * and C++ `flat_multiset` has no `merge()`. Costs one insertion per element
   * of `source`.
   *
   * @param source Set whose elements are transferred.
   */
  public merge(source: Source): void {
    // INSERTING ITS OWN ELEMENTS WOULD EMPTY OR NEVER END ITS TRAVERSAL
    if ((source as object) === this) return;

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
