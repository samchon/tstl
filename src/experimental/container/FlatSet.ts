//================================================================

/**
 * @packageDocumentation
 * @module std.experimental
 */
//================================================================
import { lower_bound } from "../../algorithm/lower_bound";
import { upper_bound } from "../../algorithm/upper_bound";
import { SetElementVector } from "../../internal/container/associative/SetElementVector";
import { UniqueTreeSet } from "../../internal/container/associative/UniqueTreeSet";
import { _Associative_arguments } from "../../internal/container/associative/_Associative_arguments";
import { _Construct_tree } from "../../internal/container/associative/_Construct_tree";
import { Comparator } from "../../internal/functional/Comparator";
import { IForwardIterator } from "../../iterator/IForwardIterator";

/**
 * Ordered set with unique keys, stored in a sorted array.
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
   * The element storage, as the constructor's factory creates it.
   *
   * @internal
   */
  protected declare data_: SetElementVector<Key, true, FlatSet<Key>>;
  private key_comp_!: Comparator<Key>;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty FlatSet.
   *
   * @param comp Strict ordering predicate. Return `true` when the first
   * argument precedes the second. Defaults to {@link less}.
   */
  public constructor(comp?: Comparator<Key>);

  /**
   * Create a FlatSet from the supplied elements using the given ordering.
   *
   * @param items Initial elements in traversal order.
   * @param comp Strict ordering predicate. Return `true` when the first
   * argument precedes the second. Defaults to {@link less}.
   */
  public constructor(items: Key[], comp?: Comparator<Key>);

  /**
   * Create a FlatSet from an existing instance.
   *
   * @param obj Source object to copy.
   */
  public constructor(obj: FlatSet<Key>);

  /**
   * Create a FlatSet from the elements in `[first, last)`.
   *
   * @param first Start of the input range.
   * @param last Exclusive end of the input range.
   * @param comp Strict ordering predicate. Return `true` when the first
   * argument precedes the second. Defaults to {@link less}.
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
   * @inheritDoc
   */
  public swap(obj: FlatSet<Key>): void {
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
   * @inheritDoc
   */
  public nth(index: number): FlatSet.Iterator<Key> {
    return this.data_.nth(index);
  }

  /**
   * @inheritDoc
   */
  public key_comp(): Comparator<Key> {
    return this.key_comp_;
  }

  /**
   * @inheritDoc
   */
  public lower_bound(key: Key): FlatSet.Iterator<Key> {
    return lower_bound(this.begin(), this.end(), key, this.value_comp());
  }

  /**
   * @inheritDoc
   */
  public upper_bound(key: Key): FlatSet.Iterator<Key> {
    return upper_bound(this.begin(), this.end(), key, this.value_comp());
  }

  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
  // THE RELEASED DECLARATIONS TYPE THE UNUSED PARAMETERS AS {}
  protected _Handle_insert(_first: {}, _last: {}): void {}

  protected _Handle_erase(_first: {}, _last: {}): void {}
}

/**
 * Iterator types for FlatSet.
 */
export namespace FlatSet {
  // HEAD
  export type Iterator<Key> = SetElementVector.Iterator<
    Key,
    true,
    FlatSet<Key>
  >;
  export type ReverseIterator<Key> = SetElementVector.ReverseIterator<
    Key,
    true,
    FlatSet<Key>
  >;

  // BODY
  export const Iterator: typeof SetElementVector.Iterator =
    SetElementVector.Iterator;
  export const ReverseIterator: typeof SetElementVector.ReverseIterator =
    SetElementVector.ReverseIterator;

  export const __MODULE = "experimental";
}
