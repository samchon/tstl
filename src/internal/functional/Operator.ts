//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IPointer } from "../../functional/IPointer";
import { IForwardIterator } from "../../iterator/IForwardIterator";

/**
 * Binary operation combining values of two iterators into the first's type.
 */
export type Operator<
  Iterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<Iterator1>, Iterator1>
  >,
  Iterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<Iterator2>, Iterator2>
  >,
> = (
  x: IPointer.ValueType<Iterator1>,
  y: IPointer.ValueType<Iterator2>,
) => IPointer.ValueType<Iterator1>;
