import assert from "node:assert/strict";

import { ForwardProbe } from "./ForwardProbe";
import { SeededRandom } from "./SeededRandom";

type Item = [key: number, id: number];

/**
 * Drive an algorithm that combines two sorted ranges into a third, comparing
 * its output with a model.
 *
 * The ranges are random, with repeated keys within and across them, and reach
 * the algorithm through forward iterators. Each element carries an identifier,
 * so the output also shows which range an element came from.
 *
 * @param props.operate Algorithm to exercise.
 * @param props.select Selects, among the elements of one key in each range,
 * those that the output holds, in order.
 * @param props.comparisons Greatest number of comparisons that the standard
 * allows for two ranges of a total length, neither of them empty.
 */
export function exercise_sorted_ranges(props: {
  operate: (
    first1: ForwardProbe<Item>,
    last1: ForwardProbe<Item>,
    first2: ForwardProbe<Item>,
    last2: ForwardProbe<Item>,
    output: ForwardProbe<Item>,
    comp: (x: Item, y: Item) => boolean,
  ) => ForwardProbe<Item>;
  select: (x: Item[], y: Item[]) => Item[];
  comparisons: (length: number) => number;
}): void {
  const random: SeededRandom = new SeededRandom(1);
  const filler: Item = [-1, -1];

  for (let round: number = 0; round < 500; ++round) {
    let id: number = 0;
    const create = (): Item[] =>
      random
        .integers(random.integer(0, 12), 0, KEYS - 1)
        .sort((x, y) => x - y)
        .map((key) => [key, id++]);
    const x: Item[] = create();
    const y: Item[] = create();

    const expected: Item[] = [];
    for (let key: number = 0; key < KEYS; ++key)
      expected.push(
        ...props.select(
          x.filter((item) => item[0] === key),
          y.filter((item) => item[0] === key),
        ),
      );
    const length: number = x.length + y.length;
    const output: Item[] = new Array<Item>(length).fill(filler);

    let comparisons: number = 0;
    const last: ForwardProbe<Item> = props.operate(
      new ForwardProbe(x, 0),
      new ForwardProbe(x, x.length),
      new ForwardProbe(y, 0),
      new ForwardProbe(y, y.length),
      new ForwardProbe(output, 0),
      (a, b) => (++comparisons, a[0] < b[0]),
    );

    // NOTHING IS WRITTEN PAST THE RETURNED POSITION
    assert.equal(last.position, expected.length);
    assert.deepEqual(output.slice(0, last.position), expected);
    assert.ok(output.slice(last.position).every((item) => item === filler));
    assert.ok(
      comparisons <=
        (x.length === 0 || y.length === 0 ? 0 : props.comparisons(length)),
      `${x.length}, ${y.length}: ${comparisons}`,
    );
  }
}

/** Number of distinct keys. */
const KEYS: number = 8;
