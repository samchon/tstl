//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IEmpty } from "../internal/container/partial/IEmpty";

/**
 * Test whether an array or container has no element.
 *
 * @param source Array or container to inspect.
 */
export function empty(source: Array<any> | IEmpty): boolean {
  if (source instanceof Array) return source.length === 0;
  else return source.empty();
}
