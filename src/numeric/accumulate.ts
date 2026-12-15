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
import { plus } from "./plus";

export function accumulate<
  InputIterator extends General<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  init: IPointer.ValueType<InputIterator>,
  op: Operator<InputIterator, InputIterator> = <any>plus,
): IPointer.ValueType<InputIterator> {
  for (; !first.equals(last); first = first.next())
    init = op(init, first.value);

  return init;
}
