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
 * Ordered set stored in a sorted array, with multiple equivalent keys
 * permitted.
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
   * The element storage, as the constructor's factory creates it.
   *
   * @internal
   */
  protected declare data_: SetElementVector<Key, false, FlatMultiSet<Key>>;
  private key_comp_!: Comparator<Key>;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty FlatMultiSet.
   *
   * @param comp Strict ordering predicate. Return `true` when the first
   * argument precedes the second. Defaults to {@link less}.
   */
  public constructor(comp?: Comparator<Key>);

  /**
   * Create a FlatMultiSet from the supplied elements using the given ordering.
   *
   * @param items Initial elements in traversal order.
   * @param comp Strict ordering predicate. Return `true` when the first
   * argument precedes the second. Defaults to {@link less}.
   */
  public constructor(items: Key[], comp?: Comparator<Key>);

  /**
   * Create a FlatMultiSet from an existing instance.
   *
   * @param obj Source object to copy.
   */
  public constructor(obj: FlatMultiSet<Key>);

  /**
   * Create a FlatMultiSet from the elements in `[first, last)`.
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
   * @inheritDoc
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
   * @inheritDoc
   */
  public nth(index: number): FlatMultiSet.Iterator<Key> {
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
  public lower_bound(key: Key): FlatMultiSet.Iterator<Key> {
    return lower_bound(this.begin(), this.end(), key, this.value_comp());
  }

  /**
   * @inheritDoc
   */
  public upper_bound(key: Key): FlatMultiSet.Iterator<Key> {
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
 * Iterator types for FlatMultiSet.
 */
export namespace FlatMultiSet {
  // HEAD
  export type Iterator<Key> = SetElementVector.Iterator<
    Key,
    false,
    FlatMultiSet<Key>
  >;
  export type ReverseIterator<Key> = SetElementVector.ReverseIterator<
    Key,
    false,
    FlatMultiSet<Key>
  >;

  // BODY
  export const Iterator: typeof SetElementVector.Iterator =
    SetElementVector.Iterator;
  export const ReverseIterator: typeof SetElementVector.ReverseIterator =
    SetElementVector.ReverseIterator;

  export const __MODULE = "experimental";
}
