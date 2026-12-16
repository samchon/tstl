//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/copy_n";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Copy the first `n` elements of `range` to the output range.
 *
 * `range` must hold at least `n` elements. A nonpositive `n` copies nothing.
 * The assignments run from the first element to the last, where C++ leaves
 * their order unspecified. `std::ranges::copy_n` takes an iterator instead of a
 * range and also returns the input position after the copied elements.
 *
 * @param range Range to copy from.
 * @param n Number of elements to copy.
 * @param output Start of the output range.
 * @returns End of the output range.
 */
export function copy_n<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(range: Range, n: number, output: OutputIterator): OutputIterator {
  return base.copy_n(begin(range), n, output);
}
