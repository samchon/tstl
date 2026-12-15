//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IEmpty } from "../partial/IEmpty";
import { IPush } from "../partial/IPush";
import { ISize } from "../partial/ISize";

/**
 * Base class of the container adaptors.
 *
 * An adaptor stores its elements in another container.
 *
 * @template T Element type.
 * @template Source Type of the underlying container.
 * @template This Derived adaptor type.
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class AdaptorContainer<
  T,
  Source extends IEmpty & ISize & IPush<T>,
  This extends AdaptorContainer<T, Source, This>,
> implements IEmpty, ISize, IPush<T>
{
  /**
   * Underlying container that stores the elements.
   */
  protected source_: Source;

  /**
   * Create an adaptor over a container.
   *
   * @param source Underlying container, which the adaptor takes over.
   */
  protected constructor(source: Source) {
    this.source_ = source;
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the number of elements.
   */
  public size(): number {
    return this.source_.size();
  }

  /**
   * Test whether the adaptor has no elements.
   */
  public empty(): boolean {
    return this.source_.empty();
  }

  /* ---------------------------------------------------------
        ELEMENTS I/O
    --------------------------------------------------------- */
  /**
   * Insert the elements in argument order.
   *
   * C++ adaptors take one element and return nothing. TSTL takes any number,
   * after `Array.prototype.push`, and returns the new size.
   *
   * @param elems Elements to insert.
   * @returns The number of elements after the insertion.
   */
  public push(...elems: T[]): number {
    return this.source_.push(...elems);
  }

  /**
   * Erase the next element in the access order of the adaptor.
   *
   * The adaptor must be nonempty.
   */
  public abstract pop(): void;

  /**
   * Exchange the elements of this adaptor and `obj`.
   *
   * @param obj Adaptor to exchange the elements with.
   */
  public swap(obj: This): void {
    [this.source_, obj.source_] = [obj.source_, this.source_];
  }
}
