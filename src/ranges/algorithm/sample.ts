//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/sample";
import { IPointer } from "../../functional/IPointer";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Copy up to `n` randomly selected elements of `range` to the output.
 *
 * Selects `min(n, N)` elements without replacement, where N is the length of
 * the range, with every subset of that size equally likely. The selected
 * elements keep their input order. A fractional `n` rounds up, and a
 * nonpositive `n` selects nothing. The output range must not overlap the input.
 *
 * Draws from `Math.random`, where C++ takes a uniform random bit generator.
 *
 * @param range Range to select from.
 * @param first Start of the output range.
 * @param n Number of elements to select.
 * @returns End of the output range.
 */
export function sample<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
>(range: Range, first: OutputIterator, n: number): OutputIterator {
  return base.sample(begin(range), end(range), first, n);
}
