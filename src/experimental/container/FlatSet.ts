//================================================================

/**
 * @packageDocumentation
 * @module std.experimental
 */
//================================================================
import { SetElementVector } from "../../internal/container/associative/SetElementVector";
import { UniqueTreeSet } from "../../internal/container/associative/UniqueTreeSet";
import { _Associative_arguments } from "../../internal/container/associative/_Associative_arguments";
import { _Construct_tree } from "../../internal/container/associative/_Construct_tree";
import { _Insert_sorted } from "../../internal/container/associative/_Insert_sorted";
import { _Merge_sorted } from "../../internal/container/associative/_Merge_sorted";
import { _Partition_point } from "../../internal/container/associative/_Partition_point";
import { Comparator } from "../../internal/functional/Comparator";
import { IForwardIterator } from "../../iterator/IForwardIterator";

/**
 * Ordered set with unique keys in a sorted array, like C++23 `std::flat_set`.
 *
 * Lookup takes `O(log N)` time; insertion and erasure of one element take
 * linear time. An iterator holds an index, so after an insertion or erasure,
 * each iterator at or after the changed position refers to another element or
 * lies at or past the end.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class FlatSet<Key> extends UniqueTreeSet<
  Key,
  FlatSet<Key>,
  FlatSet.Iterator<Key>,
  FlatSet.ReverseIterator<Key>
> {
  /**
   * Element storage, a sorted array.
   *
   * @internal
   */
  protected declare data_: SetElementVector<Key, true, FlatSet<Key>>;
  /**
   * Strict weak ordering of the keys.
   */
  private key_comp_!: Comparator<Key>;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty set.
   *
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public constructor(comp?: Comparator<Key>);

  /**
   * Create a set from the elements of an array.
   *
   * Skips each element whose key is equivalent to an earlier one. Takes
   * `O(N log N)` time, or linear time when they are sorted.
   *
   * Passes the elements to `push` as call arguments, or to `assign` as a range
   * when they number more than 32,768.
   *
   * @param items Elements to insert.
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public constructor(items: Key[], comp?: Comparator<Key>);

  /**
   * Create a copy of a set, with its comparator.
   *
   * Takes linear time.
   *
   * @param obj Set to copy.
   */
  public constructor(obj: FlatSet<Key>);

  /**
   * Create a set from the elements of `[first, last)`.
   *
   * Skips each element whose key is equivalent to an earlier one. Takes
   * `O(N log N)` time, or linear time when they are sorted.
   *
   * @param first Start of the range.
   * @param last End of the range.
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public constructor(
    first: Readonly<IForwardIterator<Key>>,
    last: Readonly<IForwardIterator<Key>>,
    comp?: Comparator<Key>,
  );

  public constructor(
    ...args: _Associative_arguments<Key, FlatSet<Key>, [comp?: Comparator<Key>]>
  ) {
    super((thisArg) => new SetElementVector(thisArg));

    _Construct_tree(this, FlatSet, args, (comp) => {
      this.key_comp_ = comp;
    });
  }

  /**
   * Exchange the elements and orderings of this set and `obj`.
   *
   * Iterators stay valid and then belong to the other set.
   *
   * @param obj Set to exchange with.
   */
  public swap(obj: FlatSet<Key>): void {
    // SWAP CONTENTS
    [this.data_, obj.data_] = [obj.data_, this.data_];
    SetElementVector._Swap_associative(this.data_, obj.data_);

    // SWAP COMPARATORS
    [this.key_comp_, obj.key_comp_] = [obj.key_comp_, this.key_comp_];
  }

  /**
   * Move the elements of `source` whose keys are absent into this set.
   *
   * @param source Set whose elements are transferred.
   *
   * @internal
   */
  public merge(source: FlatSet<Key>): void {
    const { inserted, erased } = _Merge_sorted(
      this.data_.data(),
      source.data_.data(),
      this.value_comp(),
    );
    for (const [first, last] of inserted)
      this._Handle_insert(this.nth(first), this.nth(last));

    // FROM THE BACK, WHERE NO EARLIER ERASURE SHIFTS THE INDICES
    for (const [first, last] of erased.reverse())
      source._Handle_erase(source.nth(first), source.nth(last));
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get an iterator to the element at `index`.
   *
   * Not in C++23 `std::flat_set`, where `begin() + index` does the same. The
   * index is not checked.
   *
   * @param index Position in `[0, size()]`; `size()` gives `end()`.
   */
  public nth(index: number): FlatSet.Iterator<Key> {
    return this.data_.nth(index);
  }

  /**
   * Get the strict weak ordering of the keys.
   */
  public key_comp(): Comparator<Key> {
    return this.key_comp_;
  }

  /**
   * Find the first element whose key does not precede `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns An iterator to the element, or `end()` when every key precedes
   * `key`.
   */
  public lower_bound(key: Key): FlatSet.Iterator<Key> {
    const data: Key[] = this.data_.data();
    const comp: Comparator<Key> = this.value_comp();
    return this.nth(
      _Partition_point(data, 0, data.length, (elem) => comp(elem, key)),
    );
  }

  /**
   * Find the first element whose key follows `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns An iterator to the element, or `end()` when no key follows
   * `key`.
   */
  public upper_bound(key: Key): FlatSet.Iterator<Key> {
    const data: Key[] = this.data_.data();
    const comp: Comparator<Key> = this.value_comp();
    return this.nth(
      _Partition_point(data, 0, data.length, (elem) => !comp(key, elem)),
    );
  }

  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert the elements of `[first, last)`, moving each stored one at most
   * once.
   *
   * Drops an element that has an equivalent in the set or before it in the
   * range. A throw from the range or the comparator leaves the set unchanged.
   *
   * @param first Start of the range.
   * @param last End of the range.
   *
   * @internal
   */
  protected _Insert_by_range<
    InputIterator extends Readonly<IForwardIterator<Key, InputIterator>>,
  >(first: InputIterator, last: InputIterator): void {
    const items: Key[] = [];
    for (; !first.equals(last); first = first.next()) items.push(first.value);

    for (const [begin, end] of _Insert_sorted(
      this.data_.data(),
      items,
      true,
      this.value_comp(),
    ))
      this._Handle_insert(this.nth(begin), this.nth(end));
  }

  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
  /**
   * Do nothing, as the sorted array is the only index.
   */
  // THE RELEASED DECLARATIONS TYPE THE UNUSED PARAMETERS AS {}
  // lint-disable-next-line no-empty-pattern
  protected _Handle_insert({}: {}, {}: {}): void {}

  /**
   * Do nothing, as the sorted array is the only index.
   */
  // THE RELEASED DECLARATIONS TYPE THE UNUSED PARAMETERS AS {}
  // lint-disable-next-line no-empty-pattern
  protected _Handle_erase({}: {}, {}: {}): void {}
}

/**
 * Iterator types of {@link FlatSet}.
 */
export namespace FlatSet {
  // HEAD
  /**
   * Iterator over the elements of a {@link FlatSet}.
   */
  export type Iterator<Key> = SetElementVector.Iterator<
    Key,
    true,
    FlatSet<Key>
  >;
  /**
   * Reverse iterator over the elements of a {@link FlatSet}.
   */
  export type ReverseIterator<Key> = SetElementVector.ReverseIterator<
    Key,
    true,
    FlatSet<Key>
  >;

  // BODY
  /**
   * Class of the iterators of a {@link FlatSet}.
   */
  export const Iterator: typeof SetElementVector.Iterator =
    SetElementVector.Iterator;
  /**
   * Class of the reverse iterators of a {@link FlatSet}.
   */
  export const ReverseIterator: typeof SetElementVector.ReverseIterator =
    SetElementVector.ReverseIterator;

  /**
   * Module name that error messages put before the class name.
   */
  export const __MODULE = "experimental";
}
