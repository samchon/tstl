//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Vector } from "../container/Vector";
import { IPushBack } from "../internal/container/partial/IPushBack";
import { _Is_array } from "../internal/functional/_Is_array";
import { BackInsertIterator } from "./BackInsertIterator";

/**
 * Create an iterator that appends each value assigned to it to `source`.
 *
 * Wraps a native array with {@link Vector.wrap}, so the values are appended
 * to the array.
 *
 * @param source Array or container that receives the values.
 */
export function back_inserter<Source extends Array<any> | IPushBack<any>>(
  source: Source,
): BackInsertIterator<BackInsertIterator.SourceType<Source>>;

export function back_inserter<T>(
  source: Array<T> | Vector<T>,
): BackInsertIterator<Vector<T>> {
  if (_Is_array(source)) source = Vector.wrap(source);
  return new BackInsertIterator(source);
}
