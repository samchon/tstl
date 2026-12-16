//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { ErrorGenerator } from "../exception/ErrorGenerator";

/**
 * Iterators bound to one bucket of a hash container.
 *
 * A bucket iterator inherits from the iterator of the element it points
 * to, or from the container's end for the end of the bucket, so it reads as
 * that iterator does. Only `next()`, `prev()` and `equals()` differ: they
 * move within the bucket, circling through its end as a list circles through
 * its own, and compare the elements pointed to. The container's own
 * iterators compare by identity, so `it.equals(local)` is `false` where
 * `local.equals(it)` is `true`. Containers given a bucket iterator as a
 * position work on its element, through `BucketIterator.base`; a range
 * erasure walks its bucket through `BucketIterator.erase`.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export namespace BucketIterator {
  /**
   * Get a bucket after checking its index.
   *
   * @param buckets Buckets of the container.
   * @param index Index of the bucket.
   * @param source Container, named in the error.
   * @param method Method, named in the error.
   * @returns The elements in the bucket.
   * @throws {@link OutOfRange} when `index` is not an integer in
   * `[0, length())`.
   */
  export function bucket<Elem>(
    buckets: IBuckets<Elem>,
    index: number,
    source: object,
    method: string,
  ): Elem[] {
    const elements: Elem[] | undefined = buckets.at(index);
    if (elements !== undefined) return elements;
    else if (index < 0)
      throw ErrorGenerator.negative_index(source, method, index);
    throw ErrorGenerator.excessive_index(
      source,
      method,
      index,
      buckets.length(),
    );
  }

  /**
   * Create an iterator to the first element of a bucket, or to its end.
   *
   * @param buckets Buckets of the container.
   * @param index Index of the bucket.
   * @param end The container's end.
   * @param at_end Whether to point to the end of the bucket.
   * @returns The bucket iterator.
   * @throws {@link OutOfRange} when `index` is not an integer in
   * `[0, length())`.
   */
  export function create<Elem extends INode<Elem>>(
    buckets: IBuckets<Elem>,
    index: number,
    end: Elem,
    at_end: boolean,
  ): Elem {
    const elements: Elem[] = bucket(
      buckets,
      index,
      end.source(),
      at_end ? "end" : "begin",
    );
    return _Wrap(buckets, index, at_end ? null : (elements[0] ?? null), end);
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
   * @throws {@link InvalidArgument} when `first` reaches an end before `last`,
   * or when it moves from an element that has left its bucket.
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
    /**
     * Get the number of buckets.
     */
    length(): number;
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
   * Create a bucket iterator to an element of a bucket, or to its end.
   *
   * @param buckets Buckets of the container.
   * @param index Index of the bucket.
   * @param element Element to point to, or `null` for the end of the bucket.
   * @param end The container's end.
   * @returns The bucket iterator.
   */
  function _Wrap<Elem extends INode<Elem>>(
    buckets: IBuckets<Elem>,
    index: number,
    element: Elem | null,
    end: Elem,
  ): Elem {
    const pointed: Elem = element ?? end;
    const local: Elem = Object.create(pointed);
    BASES.set(local, pointed);

    // THE END OF THE BUCKET SITS BEFORE ITS FIRST AND AFTER ITS LAST ELEMENT
    const move: (method: string, step: 1 | -1) => Elem = (
      method: string,
      step: 1 | -1,
    ): Elem => {
      const elements: Elem[] = buckets.at(index);
      const position: number =
        element === null
          ? step === 1
            ? -1
            : elements.length
          : elements.indexOf(element);
      if (position === -1 && element !== null)
        throw new InvalidArgument(
          `Error on ${ErrorGenerator.get_class_name(
            end.source(),
          )}.Iterator.${method}(): the element has left bucket ${index}, by an erase or a rehash.`,
        );
      return _Wrap(buckets, index, elements[position + step] ?? null, end);
    };
    Object.defineProperties(local, {
      next: { value: () => move("next", 1) },
      prev: { value: () => move("prev", -1) },
      equals: { value: (obj: Elem) => base(obj) === pointed },
    });
    return local;
  }
}

/**
 * Iterator each bucket iterator points through, by bucket iterator.
 */
const BASES: WeakMap<object, unknown> = new WeakMap();
