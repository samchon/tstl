//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { MultiSet } from "../../../base/container/MultiSet";
import { IForwardIterator } from "../../../iterator/IForwardIterator";
import { Pair } from "../../../utility/Pair";
import { Comparator } from "../../functional/Comparator";
import { ITreeContainer } from "./ITreeContainer";
import { _Place_multi } from "./_Place_multi";

/**
 * Base class for ordered sets that permit equivalent keys.
 *
 * @template Source Derived set type.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class MultiTreeSet<
    Key,
    Source extends MultiTreeSet<Key, Source, IteratorT, ReverseT>,
    IteratorT extends MultiSet.Iterator<Key, Source, IteratorT, ReverseT>,
    ReverseT extends MultiSet.ReverseIterator<Key, Source, IteratorT, ReverseT>,
  >
  extends MultiSet<Key, Source, IteratorT, ReverseT>
  implements ITreeContainer<Key, Key, Source, IteratorT, ReverseT, Key>
{
  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Find the first element with a key equivalent to `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns An iterator to the first such element, or `end()` when there is
   * none.
   */
  public find(key: Key): IteratorT {
    const it: IteratorT = this.lower_bound(key);
    return it.equals(this.end()) || this.key_comp()(key, it.value)
      ? this.end()
      : it;
  }

  /**
   * Count the elements with a key equivalent to `key`.
   *
   * Takes `O(log N + K)` time for `K` such elements.
   *
   * @param key Key to search for.
   */
  public count(key: Key): number {
    const { first, second }: Pair<IteratorT, IteratorT> = this.equal_range(key);
    let ret: number = 0;
    for (let it: IteratorT = first; !it.equals(second); it = it.next()) ++ret;
    return ret;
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
  public abstract lower_bound(key: Key): IteratorT;

  /**
   * Find the first element whose key follows `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns An iterator to the element, or `end()` when no key follows
   * `key`.
   */
  public abstract upper_bound(key: Key): IteratorT;

  /**
   * Find the range of the elements with a key equivalent to `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns The pair of `lower_bound(key)` and `upper_bound(key)`, which
   * are equal when no key is equivalent.
   */
  public equal_range(key: Key): Pair<IteratorT, IteratorT> {
    return new Pair(this.lower_bound(key), this.upper_bound(key));
  }

  /**
   * Get the strict weak ordering of the keys.
   */
  public abstract key_comp(): Comparator<Key>;

  /**
   * Get the strict weak ordering of the elements, which is `key_comp()`.
   */
  public value_comp(): Comparator<Key> {
    return this.key_comp();
  }

  /**
   * Test whether two keys are equivalent: neither precedes the other.
   *
   * @param x First key.
   * @param y Second key.
   */
  protected _Key_eq(x: Key, y: Key): boolean {
    return !this.key_comp()(x, y) && !this.key_comp()(y, x);
  }

  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert an element at the upper bound of its key.
   *
   * @param key Element to insert.
   * @returns An iterator to the inserted element.
   */
  protected _Insert_by_key(key: Key): IteratorT {
    return this._Insert_before(this.upper_bound(key), key);
  }

  /**
   * Insert an element as close before `hint` as the order allows.
   *
   * @param hint Position the new element is suggested to precede.
   * @param key Element to insert.
   * @returns An iterator to the inserted element.
   */
  protected _Insert_by_hint(hint: IteratorT, key: Key): IteratorT {
    return this._Insert_before(
      _Place_multi<Key, IteratorT>(this, (it) => it.value, key, hint),
      key,
    );
  }

  /**
   * Insert an element before `pos`, which must keep the order.
   *
   * @param pos Position to insert before.
   * @param key Element to insert.
   * @returns An iterator to the inserted element.
   */
  private _Insert_before(pos: IteratorT, key: Key): IteratorT {
    const it: IteratorT = this.data_.insert(pos, key);
    this._Handle_insert(it, it.next());
    return it;
  }

  /**
   * Insert the elements of `[first, last)` one by one, as `insert(key)` does.
   *
   * Compares each with the last element before it searches, so that an
   * ascending range past the last element takes one comparison per element.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Insert_by_range<
    InputIterator extends Readonly<IForwardIterator<Key, InputIterator>>,
  >(first: InputIterator, last: InputIterator): void {
    for (; !first.equals(last); first = first.next())
      this._Insert_by_hint(this.end(), first.value);
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Erase the elements with a key equivalent to `key`.
   *
   * @param key Key to search for.
   * @returns The number of erased elements.
   */
  protected _Erase_by_val(key: Key): number {
    const size: number = this.size();
    const { first, second }: Pair<IteratorT, IteratorT> = this.equal_range(key);
    this._Erase_by_range(first, second);
    return size - this.size();
  }
}
