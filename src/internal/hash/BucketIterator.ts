//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { get_uid } from "../../functional/get_uid";
import { ErrorGenerator } from "../exception/ErrorGenerator";
import { IHashNode } from "./IHashNode";

/**
 * Iterators bound to one bucket of a hash container.
 *
 * A bucket iterator is a copy of the iterator of the element it points to, or
 * of the container's end for the end of the bucket, so it reads as that
 * iterator does. Its `equals()` compares the elements pointed to, and the
 * container's iterators recognize a bucket iterator that points through them.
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
   * @param index Index of the bucket.
   * @param end The container's end.
   * @returns The bucket iterator, or `undefined` when the bucket is empty.
   * @throws A native `TypeError` when `index` names no bucket.
   */
  export function begin<Elem extends INode<Elem>>(
    buckets: IBuckets<Elem>,
    index: number,
    end: Elem,
  ): Elem {
    const first: IHashNode<Elem> | null = buckets.heads()[index];
    return first === null ? undefined! : _Element(buckets, first, end);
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
    return _End(buckets.heads()[index]!.prev!.elem, end);
  }

  /**
   * Get the iterator a bucket iterator points through.
   *
   * @param it A bucket iterator, or any other iterator.
   * @returns The element's own iterator, the container's end for the end of
   * a bucket, or `it` itself when it is not a bucket iterator.
   */
  export function base<Elem>(it: Elem): Elem {
    // begin(n) OF AN EMPTY BUCKET IS undefined
    return (it as IPointing<Elem> | undefined)?.element_ ?? it;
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
    if (base(first) === first && base(last) === last)
      return eraser(first, last);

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
     * Get the first node of each bucket, in an array that a rehash replaces.
     */
    heads(): ReadonlyArray<IHashNode<Elem> | null>;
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
   * @param node Node of the element to point to.
   * @param end The container's end.
   * @returns The bucket iterator.
   */
  function _Element<Elem extends INode<Elem>>(
    buckets: IBuckets<Elem>,
    node: IHashNode<Elem>,
    end: Elem,
  ): Elem {
    const element: Elem = node.elem;

    // A REHASH REPLACES THE BUCKETS; AN ERASURE TAKES THE NODE OUT OF ITS BUCKET
    const heads: ReadonlyArray<IHashNode<Elem> | null> = buckets.heads();
    const next: () => Elem = (): Elem => {
      if (buckets.heads() !== heads || node.prev === null)
        return element.next();
      return node.next === null
        ? _End(element, end)
        : _Element(buckets, node.next, end);
    };
    return _Point(element, { next: { value: next } });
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
    return _Point(end, {
      next: { value: () => successor.next() },
      prev: { value: () => successor.prev() },
    });
  }

  /**
   * Create a copy of an iterator that points through it.
   *
   * @param element Iterator to point through.
   * @param moves Methods of the copy that move from its position.
   */
  function _Point<Elem extends INode<Elem>>(
    element: Elem,
    moves: PropertyDescriptorMap,
  ): Elem {
    // A COPY, NOT A DERIVED OBJECT: AN ENGINE GIVES AN OBJECT THAT BECOMES A
    // PROTOTYPE A LAYOUT OF ITS OWN, WHICH SLOWS EVERY LATER PASS OVER THE LIST
    const local: Elem = Object.create(Object.getPrototypeOf(element));
    Object.assign(local, element);

    return Object.defineProperties(local, {
      prev: { value: () => element.prev() },
      ...moves,
      source: { value: () => element.source() },
      equals: { value: (obj: Elem) => base(obj) === element },
      element_: { value: element },
      __get_m_iUID: { value: () => get_uid(element) },
    });
  }

  /**
   * Iterator that may be a bucket iterator.
   */
  interface IPointing<Elem> {
    /**
     * Iterator that a bucket iterator points through.
     */
    readonly element_?: Elem;
  }
}
