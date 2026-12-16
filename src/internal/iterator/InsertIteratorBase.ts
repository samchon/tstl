//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { Writeonly } from "../functional/Writeonly";

/**
 * Base class of the output iterators that insert into a container.
 *
 * @template This Derived iterator type.
 */
export abstract class InsertIteratorBase<
  T,
  This extends InsertIteratorBase<T, This>,
> implements Writeonly<IForwardIterator<T, This>> {
  /**
   * Insert an element into the container.
   *
   * @param val Element to insert.
   */
  public abstract set value(val: T);

  /**
   * Get this iterator, since incrementing an insert iterator does nothing.
   */
  public next(): This {
    // A CLASS CANNOT STATE THAT ITS INSTANCES ARE OF ITS F-BOUNDED TYPE
    const iterator: InsertIteratorBase<T, This> = this;
    return iterator as This;
  }

  /**
   * Test whether two insert iterators insert at the same position.
   *
   * @param obj Insert iterator to compare with.
   */
  public abstract equals(obj: This): boolean;
}
