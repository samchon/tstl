import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { greater } from "../functional/greater";
import { less } from "../functional/less";
import { NativeArrayIterator } from "../internal/iterator/disposable/NativeArrayIterator";
import { SeededRandom } from "../internal/test/SeededRandom";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { PriorityQueue } from "./PriorityQueue";

const drain = (queue: PriorityQueue<number>): number[] => {
  const output: number[] = [];
  while (!queue.empty()) {
    output.push(queue.top());
    queue.pop();
  }
  return output;
};

void test("pops the greatest element first through interleaved edits", () => {
  const random: SeededRandom = new SeededRandom(1);
  const queue: PriorityQueue<number> = new PriorityQueue();
  const model: number[] = [];
  for (let step: number = 0; step < 400; ++step) {
    if (model.length !== 0 && random.integer(0, 2) === 0) {
      queue.pop();
      model.sort((x, y) => y - x).shift();
    } else {
      const values: number[] = random.integers(random.integer(1, 3), 0, 30);
      assert.equal(queue.push(...values), model.length + values.length);
      model.push(...values);
    }
    if (model.length !== 0) assert.equal(queue.top(), Math.max(...model));
  }
  assert.deepEqual(
    drain(queue),
    model.sort((x, y) => y - x),
  );
  // MASTER READ undefined FROM THE TOP OF AN EMPTY QUEUE; KEEP IT
  assert.equal(queue.top(), undefined);
});

void test("builds a heap from an unordered range", () => {
  const items: number[] = [1, 5, 2, 4, 3];
  const queue: PriorityQueue<number> = new PriorityQueue(
    new NativeArrayIterator(items, 0),
    new NativeArrayIterator(items, items.length),
  );
  const copy: PriorityQueue<number> = new PriorityQueue(queue);
  assert.deepEqual(drain(queue), [5, 4, 3, 2, 1]);
  assert.deepEqual(drain(copy), [5, 4, 3, 2, 1]);

  const ascending: PriorityQueue<number> = new PriorityQueue(
    new NativeArrayIterator(items, 0),
    new NativeArrayIterator(items, items.length),
    greater,
  );
  assert.deepEqual(drain(ascending), [1, 2, 3, 4, 5]);
});

void test("keeps an explicit undefined comparator and orders by less", () => {
  const items: number[] = [1, 3, 2];
  const queues: PriorityQueue<number>[] = [
    new PriorityQueue(),
    new PriorityQueue(undefined),
    new PriorityQueue(
      new NativeArrayIterator(items, 0),
      new NativeArrayIterator(items, items.length),
      undefined,
    ),
  ];
  assert.deepEqual(
    queues.map((queue: PriorityQueue<number>) => queue.value_comp()),
    [less, undefined, undefined],
  );
  queues[1].push(...items);
  queues[2].push(0, 4);
  assert.deepEqual(
    [drain(queues[1]), drain(queues[2])],
    [
      [3, 2, 1],
      [4, 3, 2, 1, 0],
    ],
  );
});

void test("swaps elements together with their ordering", () => {
  const x: PriorityQueue<number> = new PriorityQueue(greater);
  const y: PriorityQueue<number> = new PriorityQueue();
  x.push(3, 1, 2);
  y.push(5, 6);
  x.swap(y);
  assert.equal(y.value_comp(), greater);
  x.push(4);
  y.push(0);
  assert.deepEqual(
    [drain(x), drain(y)],
    [
      [6, 5, 4],
      [0, 1, 2, 3],
    ],
  );
});

void test("builds a heap from iterators of another realm", () => {
  const [first, last]: [
    first: IForwardIterator<number>,
    last: IForwardIterator<number>,
  ] = runInNewContext(`
    const at = (position) => ({
      value: [1, 3, 2][position],
      position,
      next: () => at(position + 1),
      equals: (obj) => obj.position === position,
    });
    [at(0), at(3)];
  `);
  assert.deepEqual(drain(new PriorityQueue(first, last)), [3, 2, 1]);
});
