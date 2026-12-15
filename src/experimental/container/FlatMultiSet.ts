//================================================================

/**
 * @packageDocumentation
 * @module std.experimental
 */
//================================================================
import { lower_bound } from "../../algorithm/lower_bound";
import { upper_bound } from "../../algorithm/upper_bound";
import { MultiTreeSet } from "../../internal/container/associative/MultiTreeSet";
import { SetElementVector } from "../../internal/container/associative/SetElementVector";
import { _Associative_arguments } from "../../internal/container/associative/_Associative_arguments";
import { _Construct_tree } from "../../internal/container/associative/_Construct_tree";
import { Comparator } from "../../internal/functional/Comparator";
import { IForwardIterator } from "../../iterator/IForwardIterator";

/**
 * Ordered set that permits equivalent keys, stored in a sorted array.
 *
 * Equivalent keys stay in insertion order. Lookups take `O(log N)` time, and
 * insertions and erasures take linear time. An iterator is a position in the
 * array: an insertion or erasure moves the elements after its position, so
 * the iterators there refer to other elements.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class FlatMultiSet<Key> extends MultiTreeSet<
  Key,
  FlatMultiSet<Key>,
  FlatMultiSet.Iterator<Key>,
  FlatMultiSet.ReverseIterator<Key>
> {
  /**
   * Element storage, a sorted array.
   *
   * @internal
   */
  protected declare data_: SetElementVector<Key, false, FlatMultiSet<Key>>;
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
   * Takes `O(N^2)` time in the worst case, where C++ takes `O(N log N)`.
   *
   * @param items Elements to insert.
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public constructor(items: Key[], comp?: Comparator<Key>);

  /**
   * Create a copy of a set, with its comparator.
   *
   * Takes `O(N log N)` time, where C++ takes linear time.
   *
   * @param obj Set to copy.
   */
  public constructor(obj: FlatMultiSet<Key>);

  /**
   * Create a set from the elements of `[first, last)`.
   *
   * Takes `O(N^2)` time in the worst case, where C++ takes `O(N log N)`.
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
    ...args: _Associative_arguments<
      Key,
      FlatMultiSet<Key>,
      [comp?: Comparator<Key>]
    >
  ) {
    super((thisArg) => new SetElementVector(thisArg));

    _Construct_tree(this, FlatMultiSet, args, (comp) => {
      this.key_comp_ = comp;
    });
  }

  /**
   * Exchange the elements and the comparator with those of `obj`.
   *
   * Iterators keep referring to their positions, which now belong to the
   * other set.
   *
   * @param obj Set to exchange the elements with.
   */
  public swap(obj: FlatMultiSet<Key>): void {
    // SWAP CONTENTS
    [this.data_, obj.data_] = [obj.data_, this.data_];
    SetElementVector._Swap_associative(this.data_, obj.data_);

    // SWAP COMPARATORS
    [this.key_comp_, obj.key_comp_] = [obj.key_comp_, this.key_comp_];
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get an iterator to the element at `index`.
   *
   * Not in C++23 `std::flat_multiset`, where `begin() + index` does the same.
   * The index is not checked.
   *
   * @param index Position in `[0, size()]`; `size()` gives `end()`.
   */
  public nth(index: number): FlatMultiSet.Iterator<Key> {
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
  public lower_bound(key: Key): FlatMultiSet.Iterator<Key> {
    return lower_bound(this.begin(), this.end(), key, this.value_comp());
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
  public upper_bound(key: Key): FlatMultiSet.Iterator<Key> {
    return upper_bound(this.begin(), this.end(), key, this.value_comp());
  }

  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
  // THE RELEASED DECLARATIONS TYPE THE UNUSED PARAMETERS AS {}
  /**
   * Do nothing: the sorted array needs no separate index.
   *
   * @param _first Start of the inserted range.
   * @param _last End of the inserted range.
   */
  protected _Handle_insert(_first: {}, _last: {}): void {}

  /**
   * Do nothing: the sorted array needs no separate index.
   *
   * @param _first Start of the erased range.
   * @param _last End of the erased range.
   */
  protected _Handle_erase(_first: {}, _last: {}): void {}
}

/**
 * Iterator types of {@link FlatMultiSet}.
 */
export namespace FlatMultiSet {
  // HEAD
  /**
   * Iterator over the elements of a {@link FlatMultiSet}.
   */
  export type Iterator<Key> = SetElementVector.Iterator<
    Key,
    false,
    FlatMultiSet<Key>
  >;
  /**
   * Reverse iterator over the elements of a {@link FlatMultiSet}.
   */
  export type ReverseIterator<Key> = SetElementVector.ReverseIterator<
    Key,
    false,
    FlatMultiSet<Key>
  >;

  // BODY
  /**
   * Class of the iterators of a {@link FlatMultiSet}.
   */
  export const Iterator: typeof SetElementVector.Iterator =
    SetElementVector.Iterator;
  /**
   * Class of the reverse iterators of a {@link FlatMultiSet}.
   */
  export const ReverseIterator: typeof SetElementVector.ReverseIterator =
    SetElementVector.ReverseIterator;

  /**
   * Name of the namespace that exports {@link FlatMultiSet}.
   */
  export const __MODULE = "experimental";
}
