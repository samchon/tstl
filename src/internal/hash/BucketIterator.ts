//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { get_uid } from "../../functional/get_uid";
import { ErrorGenerator } from "../exception/ErrorGenerator";

/**
 * Iterators bound to one bucket of a hash container.
 *
 * A bucket iterator inherits from the iterator of the element it points to,
 * or from the container's end for the end of the bucket, so it reads as that
 * iterator does. Its `equals()` compares the elements pointed to, and the
 * container's iterators recognize a bucket iterator that inherits from them.
 * It also shares that iterator's {@link get_uid} identifier, so `hash()`,
 * `less()` and `equal_to()` treat both alike. Only `next()` and the end's
 * `prev()` move differently:
 *
 * - `next()` of an element moves to the next element of the bucket, and from
 *   its last element to the end of the bucket. After an erasure takes the
 *   element out of the bucket, or after any rehash, it moves as the element's
 *   own iterator does.
 * - `prev()` of an element moves as the element's own iterator does.
 * - `next()` and `prev()` of the end return the successor and the predecessor
 *   of the element that followed the bucket's last element when the end was
 *   made.
 *
 * Containers given a bucket iterator as a position work on its element,
 * through `BucketIterator.base`; a range erasure walks its bucket through
 * `BucketIterator.erase`.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export namespace BucketIterator {
  /**
   * Create a bucket iterator to the first element of a bucket.
   *
   * @param buckets Buckets of the container.
   * @param index Index of a nonempty bucket.
   * @param end The container's end.
   * @returns The bucket iterator, or `undefined` when the bucket is empty.
   * @throws A native `TypeError` when `index` names no bucket.
   */
  export function begin<Elem extends INode<Elem>>(
    buckets: IBuckets<Elem>,
    index: number,
    end: Elem,
  ): Elem {
    const elements: Elem[] = buckets.at(index);
    const first: Elem = elements[0];
    return first === undefined
      ? first
      : _Element(buckets, index, elements, first, end);
  }

  /**
   * Create the end of a bucket.
   *
   * @param buckets Buckets of the container.
   * @param index Index of a nonempty bucket.
   * @param end The container's end.
   * @returns The end of the bucket.
   * @throws A native `TypeError` when `index` names no bucket or an empty one.
   */
  export function end<Elem extends INode<Elem>>(
    buckets: IBuckets<Elem>,
    index: number,
    end: Elem,
  ): Elem {
    const elements: Elem[] = buckets.at(index);
    return _End(elements[elements.length - 1], end);
  }

  /**
   * Get the iterator a bucket iterator points through.
   *
   * @param it A bucket iterator, or any other iterator.
   * @returns The element's own iterator, the container's end for the end of
   * a bucket, or `it` itself when it is not a bucket iterator.
   */
  export function base<Elem>(it: Elem): Elem {
    return (BASES.get(it as object) as Elem | undefined) ?? it;
  }

  /**
   * Erase a range that may be bounded by bucket iterators.
   *
   * When neither bound is a bucket iterator, calls `eraser(first, last)`.
   * Otherwise collects every element `first` visits through `next()` before
   * it reaches `last`, then calls `eraser(target)` for each; when the walk
   * throws, nothing is erased.
   *
   * @param first Start of the range.
   * @param last End of the range.
   * @param eraser Erases a range, or one element when `last` is omitted.
   * @returns What the eraser returns for a range without bucket iterators,
   * and `last` otherwise.
   * @throws {@link InvalidArgument} when `first` reaches an end before `last`.
   */
  export function erase<Elem extends INode<Elem>>(
    first: Elem,
    last: Elem,
    eraser: (first: Elem, last?: Elem) => Elem,
  ): Elem {
    if (!BASES.has(first) && !BASES.has(last)) return eraser(first, last);

    const targets: Elem[] = [];
    const goal: Elem = base(last);
    for (let it: Elem = first; base(it) !== goal; it = it.next()) {
      if (base(it).equals(it.source().end()))
        throw new InvalidArgument(
          `Error on ${ErrorGenerator.get_class_name(
            it.source(),
          )}.erase(): parametric last is not reachable from first.`,
        );
      targets.push(base(it));
    }
    for (const target of targets) eraser(target);
    return last;
  }

  /**
   * Buckets of a hash container.
   */
  export interface IBuckets<Elem> {
    /**
     * Get the elements of bucket `index`.
     *
     * @param index Index of the bucket.
     * @returns The bucket, or `undefined` when `index` names no bucket.
     */
    at(index: number): Elem[];
  }

  /**
   * Iterator of a hash container.
   */
  export interface INode<Elem> {
    /**
     * Get the iterator to the next element in traversal order.
     */
    next(): Elem;
    /**
     * Get the iterator to the previous element in traversal order.
     */
    prev(): Elem;
    /**
     * Test whether two iterators point to the same position.
     *
     * @param obj Iterator to compare with.
     */
    equals(obj: Elem): boolean;
    /**
     * Get the container, whose `end()` ends every bucket iterator.
     */
    source(): { end(): Elem };
  }

  /**
   * Create a bucket iterator to an element of a bucket.
   *
   * @param buckets Buckets of the container.
   * @param index Index of the bucket.
   * @param elements Elements of the bucket.
   * @param element Element to point to.
   * @param end The container's end.
   * @returns The bucket iterator.
   */
  function _Element<Elem extends INode<Elem>>(
    buckets: IBuckets<Elem>,
    index: number,
    elements: Elem[],
    element: Elem,
    end: Elem,
  ): Elem {
    const local: Elem = Object.create(element);
    BASES.set(local, element);

    // A REHASH REPLACES THE BUCKET; AN ERASURE TAKES THE ELEMENT OUT OF IT
    const next: () => Elem = (): Elem => {
      const position: number =
        buckets.at(index) === elements ? elements.indexOf(element) : -1;
      if (position === -1) return element.next();
      else if (position === elements.length - 1) return _End(element, end);
      return _Element(buckets, index, elements, elements[position + 1], end);
    };
    Object.defineProperties(local, {
      next: { value: next },
      equals: { value: (obj: Elem) => base(obj) === element },
      __get_m_iUID: { value: () => get_uid(element) },
    });
    return local;
  }

  /**
   * Create the end of a bucket.
   *
   * @param last Last element of the bucket.
   * @param end The container's end.
   * @returns The end of the bucket.
   */
  function _End<Elem extends INode<Elem>>(last: Elem, end: Elem): Elem {
    const successor: Elem = last.next();
    const local: Elem = Object.create(end);
    BASES.set(local, end);

    Object.defineProperties(local, {
      next: { value: () => successor.next() },
      prev: { value: () => successor.prev() },
      equals: { value: (obj: Elem) => base(obj) === end },
      __get_m_iUID: { value: () => get_uid(end) },
    });
    return local;
  }
}

/**
 * Iterator each bucket iterator points through, by bucket iterator.
 */
const BASES: WeakMap<object, unknown> = new WeakMap();
