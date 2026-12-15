//================================================================

/**
 * @packageDocumentation
 * @module std.experimental
 */
//================================================================
import { lower_bound } from "../../algorithm/lower_bound";
import { upper_bound } from "../../algorithm/upper_bound";
import { MapElementVector } from "../../internal/container/associative/MapElementVector";
import { MultiTreeMap } from "../../internal/container/associative/MultiTreeMap";
import { _Associative_arguments } from "../../internal/container/associative/_Associative_arguments";
import { _Construct_tree } from "../../internal/container/associative/_Construct_tree";
import { Comparator } from "../../internal/functional/Comparator";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { Entry } from "../../utility/Entry";
import { IPair } from "../../utility/IPair";

/**
 * Ordered map stored in a sorted array, with multiple entries permitted per
 * equivalent key.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class FlatMultiMap<Key, T> extends MultiTreeMap<
  Key,
  T,
  FlatMultiMap<Key, T>,
  FlatMultiMap.Iterator<Key, T>,
  FlatMultiMap.ReverseIterator<Key, T>
> {
  /**
   * The element storage, as the constructor's factory creates it.
   *
   * @internal
   */
  protected declare data_: MapElementVector<
    Key,
    T,
    false,
    FlatMultiMap<Key, T>
  >;
  private key_comp_!: Comparator<Key>;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty FlatMultiMap.
   *
   * @param comp Strict ordering predicate. Return `true` when the first
   * argument precedes the second. Defaults to {@link less}.
   */
  public constructor(comp?: Comparator<Key>);

  /**
   * Create a FlatMultiMap from the supplied elements using the given ordering.
   *
   * @param items Initial elements in traversal order.
   * @param comp Strict ordering predicate. Return `true` when the first
   * argument precedes the second. Defaults to {@link less}.
   */
  public constructor(items: IPair<Key, T>[], comp?: Comparator<Key>);

  /**
   * Create a FlatMultiMap from an existing instance.
   *
   * @param obj Source object to copy.
   */
  public constructor(obj: FlatMultiMap<Key, T>);

  /**
   * Create a FlatMultiMap from the elements in `[first, last)`.
   *
   * @param first Start of the input range.
   * @param last Exclusive end of the input range.
   * @param comp Strict ordering predicate. Return `true` when the first
   * argument precedes the second. Defaults to {@link less}.
   */
  public constructor(
    first: Readonly<IForwardIterator<IPair<Key, T>>>,
    last: Readonly<IForwardIterator<IPair<Key, T>>>,
    comp?: Comparator<Key>,
  );

  public constructor(
    ...args: _Associative_arguments<
      IPair<Key, T>,
      FlatMultiMap<Key, T>,
      [comp?: Comparator<Key>]
    >
  ) {
    super((thisArg) => new MapElementVector(thisArg));

    _Construct_tree(this, FlatMultiMap, args, (comp) => {
      this.key_comp_ = comp;
    });
  }

  /**
   * @inheritDoc
   */
  public swap(obj: FlatMultiMap<Key, T>): void {
    // SWAP CONTENTS
    [this.data_, obj.data_] = [obj.data_, this.data_];
    MapElementVector._Swap_associative(this.data_, obj.data_);

    // SWAP COMPARATORS
    [this.key_comp_, obj.key_comp_] = [obj.key_comp_, this.key_comp_];
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public nth(index: number): FlatMultiMap.Iterator<Key, T> {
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
  public lower_bound(key: Key): FlatMultiMap.Iterator<Key, T> {
    return lower_bound(
      this.begin(),
      this.end(),
      this._Capsule_key(key),
      this.value_comp(),
    );
  }

  /**
   * @inheritDoc
   */
  public upper_bound(key: Key): FlatMultiMap.Iterator<Key, T> {
    return upper_bound(
      this.begin(),
      this.end(),
      this._Capsule_key(key),
      this.value_comp(),
    );
  }

  private _Capsule_key(key: Key): Entry<Key, T> {
    // LOWER_BOUND() TAKES AN ENTRY, BUT VALUE_COMP() READS ONLY ITS KEY
    return { first: key } as Entry<Key, T>;
  }

  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
  // THE RELEASED DECLARATIONS TYPE THE UNUSED PARAMETERS AS {}
  protected _Handle_insert(_first: {}, _last: {}): void {}

  protected _Handle_erase(_first: {}, _last: {}): void {}
}

/**
 * Iterator types for FlatMultiMap.
 */
export namespace FlatMultiMap {
  // HEAD
  export type Iterator<Key, T> = MapElementVector.Iterator<
    Key,
    T,
    false,
    FlatMultiMap<Key, T>
  >;
  export type ReverseIterator<Key, T> = MapElementVector.ReverseIterator<
    Key,
    T,
    false,
    FlatMultiMap<Key, T>
  >;

  // BODY
  export const Iterator: typeof MapElementVector.Iterator =
    MapElementVector.Iterator;
  export const ReverseIterator: typeof MapElementVector.ReverseIterator =
    MapElementVector.ReverseIterator;

  export const __MODULE = "experimental";
}
