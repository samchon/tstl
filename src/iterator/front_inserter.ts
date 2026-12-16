//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPushFront } from "../internal/container/partial/IPushFront";
import { FrontInsertIterator } from "./FrontInsertIterator";

/**
 * Create an iterator that prepends each value assigned to it to `source`.
 *
 * @param source Container that receives the values.
 */
export function front_inserter<
  Source extends IPushFront<FrontInsertIterator.ValueType<Source>>,
>(source: Source): FrontInsertIterator<Source> {
  return new FrontInsertIterator(source);
}
