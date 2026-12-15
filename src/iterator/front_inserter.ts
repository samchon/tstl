//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPushFront } from "../internal/container/partial/IPushFront";
import { FrontInsertIterator } from "./FrontInsertIterator";

/**
 * Create an output iterator that prepends each assigned value.
 *
 * @param source Container receiving the prepended values.
 * @returns A front insertion iterator for the destination.
 */
export function front_inserter<
  Source extends IPushFront<FrontInsertIterator.ValueType<Source>>,
>(source: Source): FrontInsertIterator<Source> {
  return new FrontInsertIterator(source);
}
