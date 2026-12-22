//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IEmpty } from "../internal/container/partial/IEmpty";
import { _Is_array } from "../internal/functional/_Is_array";

/**
 * Test whether an array or container has no element.
 *
 * @param source Array or container to inspect.
 */
export function empty(source: Array<any> | IEmpty): boolean {
  if (_Is_array(source)) return source.length === 0;
  else return source.empty();
}
