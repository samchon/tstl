//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { General } from "../internal/functional/General";
import { Operator } from "../internal/functional/Operator";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { multiplies } from "./multiplies";
import { plus } from "./plus";

/**
 * Fold the products of paired elements of two ranges into an initial value.
 *
 * Pairs each element of `[first1, last1)` with the element at the same offset
 * from `first2`, in order.
 *
 * @param first1 Start of the first range.
 * @param last1 End of the first range.
 * @param first2 Start of the second range, which holds at least as many
 * elements as the first.
 * @param value Initial value.
 * @param adder Binary operation applied as `value = adder(value, product)` for
 * each pair. Defaults to {@link plus}.
 * @param multiplier Binary operation computing the product of a pair, the
 * first range's element first. Defaults to {@link multiplies}.
 * @returns The final value of `value`, which is `value` itself for an empty
 * first range.
 */
export function inner_product<
  InputIterator1 extends General<
    IForwardIterator<IPointer.ValueType<InputIterator1>, InputIterator1>
  >,
  InputIterator2 extends General<
    IForwardIterator<IPointer.ValueType<InputIterator2>, InputIterator2>
  >,
>(
  first1: InputIterator1,
  last1: InputIterator1,
  first2: InputIterator2,
  value: IPointer.ValueType<InputIterator1>,
  // THE DEFAULTS TAKE COMPUTABLE VALUES, AS std::plus AND std::multiplies DO
  adder: Operator<InputIterator1, InputIterator1> = plus as Operator<
    InputIterator1,
    InputIterator1
  >,
  multiplier: Operator<InputIterator1, InputIterator2> = multiplies as Operator<
    InputIterator1,
    InputIterator2
  >,
): IPointer.ValueType<InputIterator1> {
  for (; !first1.equals(last1); first1 = first1.next()) {
    value = adder(value, multiplier(first1.value, first2.value));
    first2 = first2.next();
  }
  return value;
}
