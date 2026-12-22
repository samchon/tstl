//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ISize } from "../internal/container/partial/ISize";
import { _Is_array } from "../internal/functional/_Is_array";

/**
 * Get the number of elements in an array or container.
 *
 * @param source Array or container to inspect.
 */
export function size(source: Array<any> | ISize): number {
  if (_Is_array(source)) return source.length;
  else return source.size();
}
