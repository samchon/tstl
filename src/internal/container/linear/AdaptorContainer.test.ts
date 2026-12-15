import assert from "node:assert/strict";
import { test } from "vitest";

import { Queue } from "../../../container/Queue";
import { Stack } from "../../../container/Stack";

void test("serves a queue first-in first-out and a stack last-in first-out", () => {
  const queue: Queue<number> = new Queue();
  const stack: Stack<number> = new Stack();
  assert.equal(queue.push(1, 2, 3), 3);
  assert.equal(stack.push(1, 2, 3), 3);
  assert.deepEqual([queue.front(), queue.back(), stack.top()], [1, 3, 3]);

  const order: number[][] = [[], []];
  while (queue.empty() === false) {
    order[0].push(queue.front());
    queue.pop();
  }
  while (stack.empty() === false) {
    order[1].push(stack.top());
    stack.pop();
  }
  assert.deepEqual(order, [
    [1, 2, 3],
    [3, 2, 1],
  ]);
});

void test("reads undefined from the top of an empty stack, as master did", () => {
  const stack: Stack<number> = new Stack();
  assert.equal(stack.top(), undefined);
  stack.push(1);
  stack.pop();
  assert.equal(stack.top(), undefined);
});

void test("copies independently and swaps the underlying storage", () => {
  const x: Stack<number> = new Stack();
  x.push(1, 2);
  const copy: Stack<number> = new Stack(x);
  x.pop();
  assert.deepEqual([x.size(), copy.size(), copy.top()], [1, 2, 2]);

  const y: Queue<number> = new Queue();
  const z: Queue<number> = new Queue();
  y.push(1);
  z.push(2, 3);
  y.swap(z);
  assert.deepEqual([y.size(), y.front(), z.front()], [2, 2, 1]);
  assert.equal(new Queue(y).back(), 3);
});
