import assert from "node:assert/strict";
import { test } from "vitest";

import { VariadicMutableSingleton } from "./VariadicMutableSingleton";

void test("loads, sets and reloads each tuple of arguments on its own", async () => {
  let calls: number = 0;
  const singleton: VariadicMutableSingleton<number, [number, number]> =
    new VariadicMutableSingleton(async (x: number, y: number) => {
      ++calls;
      return x + y;
    });
  assert.equal(await singleton.get(1, 2), 3);
  assert.equal(await singleton.get(1, 2), 3);
  assert.equal(await singleton.get(2, 2), 4);
  assert.equal(calls, 2);

  await singleton.set(1, 2, 30);
  assert.equal(await singleton.get(1, 2), 30);
  assert.equal(await singleton.reload(1, 2), 3);
  assert.equal(calls, 3);
});

void test("clears one tuple, or every tuple without arguments", async () => {
  const singleton: VariadicMutableSingleton<number, [number]> =
    new VariadicMutableSingleton(async (x: number) => x);
  await singleton.get(1);
  await singleton.get(2);
  await singleton.clear(1);
  assert.deepEqual(
    [await singleton.is_loaded(1), await singleton.is_loaded(2)],
    [false, true],
  );
  await singleton.clear();
  assert.equal(await singleton.is_loaded(2), false);
});

void test("groups tuples by the supplied hasher and predicate", async () => {
  let calls: number = 0;
  const singleton: VariadicMutableSingleton<number, [string]> =
    new VariadicMutableSingleton<number, [string]>(
      async () => ++calls,
      ([key]) => key.length,
      ([x], [y]) => x.toLowerCase() === y.toLowerCase(),
    );
  assert.equal(await singleton.get("Key"), 1);
  assert.equal(await singleton.get("KEY"), 1);
  assert.equal(await singleton.get("kex"), 2);
});
