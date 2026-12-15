//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IEmpty } from "../internal/container/partial/IEmpty";

/**
 * Query empty state for a TSTL container. The current array branch instead
 * checks for a nonzero length.
 *
 * @param source Array or container to inspect.
 * @returns `source.empty()` for a TSTL container. For a native array, `true`
 * when the array contains an element.
 */
export function empty(source: Array<any> | IEmpty): boolean {
  if (source instanceof Array) return source.length !== 0;
  else return source.empty();
}
