//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { Operator } from "../internal/functional/Operator";
import { Writeonly } from "../internal/functional/Writeonly";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { plus } from "./plus";
import { transform_inclusive_scan } from "./transform_inclusive_scan";

export function inclusive_scan<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, OutputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  output: OutputIterator,
  adder: Operator<InputIterator, InputIterator> = <any>plus,
  init?: IPointer.ValueType<InputIterator>,
): OutputIterator {
  return transform_inclusive_scan(
    first,
    last,
    <any>output,
    adder,
    (val) => val,
    init,
  );
}
