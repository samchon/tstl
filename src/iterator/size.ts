//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ISize } from "../internal/container/partial/ISize";

/**
 * Get the number of elements in an array or container.
 *
 * @param source Array or container to inspect.
 * @returns The number of elements.
 */
export function size(source: Array<any> | ISize): number {
  if (source instanceof Array) return source.length;
  else return source.size();
}
