//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Vector } from "../container/Vector";
import { IPushBack } from "../internal/container/partial/IPushBack";
import { BackInsertIterator } from "./BackInsertIterator";

/**
 * Create an output iterator that appends each assigned value.
 *
 * @param source Array or container receiving the appended values.
 * @returns A back insertion iterator for the destination.
 */
export function back_inserter<Source extends Array<any> | IPushBack<any>>(
  source: Source,
): BackInsertIterator<BackInsertIterator.SourceType<Source>>;

export function back_inserter<T>(
  source: Array<T> | Vector<T>,
): BackInsertIterator<Vector<T>> {
  if (source instanceof Array) source = Vector.wrap(source);
  return new BackInsertIterator(source);
}
