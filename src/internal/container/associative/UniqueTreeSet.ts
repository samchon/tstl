//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { UniqueSet } from "../../../base/container/UniqueSet";
import { IForwardIterator } from "../../../iterator/IForwardIterator";
import { Pair } from "../../../utility/Pair";
import { Comparator } from "../../functional/Comparator";
import { ITreeContainer } from "./ITreeContainer";
import { _Place_unique } from "./_Place_unique";

/**
 * Base class for ordered sets with unique keys.
 *
 * @template Source Derived set type.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class UniqueTreeSet<
    Key,
    Source extends UniqueTreeSet<Key, Source, IteratorT, ReverseT>,
    IteratorT extends UniqueSet.Iterator<Key, Source, IteratorT, ReverseT>,
    ReverseT extends UniqueSet.ReverseIterator<
      Key,
      Source,
      IteratorT,
      ReverseT
    >,
  >
  extends UniqueSet<Key, Source, IteratorT, ReverseT>
  implements ITreeContainer<Key, Key, Source, IteratorT, ReverseT, Key>
{
  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Find the element with a key equivalent to `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns An iterator to the element, or `end()` when there is none.
   */
  public find(key: Key): IteratorT {
    const it: IteratorT = this.lower_bound(key);
    return it.equals(this.end()) || this.key_comp()(key, it.value)
      ? this.end()
      : it;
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
   * Find the range of the element with a key equivalent to `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns The pair of `lower_bound(key)` and `upper_bound(key)`, which
   * are equal when no key is equivalent.
   */
  public equal_range(key: Key): Pair<IteratorT, IteratorT> {
    const it: IteratorT = this.lower_bound(key);
    return new Pair(
      it,
      it.equals(this.end()) || this.key_comp()(key, it.value) ? it : it.next(),
    );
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
   * Insert an element at its sorted position unless its key is present.
   *
   * @param key Element to insert.
   * @returns A pair of an iterator to the element with the key and whether
   * the insertion took place.
   */
  protected _Insert_by_key(key: Key): Pair<IteratorT, boolean> {
    return this._Insert_unless_present(key);
  }

  /**
   * Insert an element, placing it before `hint` when the order allows.
   *
   * Inserts before `hint` when the key sorts strictly between the predecessor
   * of `hint` and `hint`, and as `_Insert_by_key` does otherwise.
   *
   * @param hint Position the new element is suggested to precede.
   * @param key Element to insert.
   * @returns An iterator to the inserted element, or to the element with an
   * equivalent key.
   */
  protected _Insert_by_hint(hint: IteratorT, key: Key): IteratorT {
    return this._Insert_unless_present(key, hint).first;
  }

  /**
   * Insert an element unless its key is present.
   *
   * @param key Element to insert.
   * @param hint Position to try before searching.
   * @returns A pair of an iterator to the element with the key and whether
   * the insertion took place.
   */
  private _Insert_unless_present(
    key: Key,
    hint?: IteratorT,
  ): Pair<IteratorT, boolean> {
    const place: Pair<IteratorT, boolean> = _Place_unique<Key, IteratorT>(
      this,
      (it) => it.value,
      key,
      hint,
    );
    if (!place.second) return place;

    const it: IteratorT = this.data_.insert(place.first, key);
    this._Handle_insert(it, it.next());
    return new Pair(it, true);
  }

  /**
   * Insert the elements of `[first, last)` one by one, as `insert(key)` does.
   *
   * Compares each with the last element before it searches, so that an
   * ascending range past the last element takes one comparison per element.
   *
   * @param first Start of the range.
   * @param last End of the range.
   *
   * @internal
   */
  protected _Insert_by_range<
    InputIterator extends Readonly<IForwardIterator<Key, InputIterator>>,
  >(first: InputIterator, last: InputIterator): void {
    for (; !first.equals(last); first = first.next())
      this._Insert_by_hint(this.end(), first.value);
  }
}
