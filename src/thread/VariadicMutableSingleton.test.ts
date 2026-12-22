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

void test("keeps nothing for a tuple that is only asked about or cleared", async () => {
  // EVERY TUPLE HASHES ALIKE, SO A LOOKUP COMPARES IT WITH EACH STORED ONE
  let matches: number = 0;
  const singleton: VariadicMutableSingleton<number, [number]> =
    new VariadicMutableSingleton<number, [number]>(
      async (x: number) => x,
      () => 0,
      ([x], [y]) => (++matches, x === y),
    );
  for (let i: number = 0; i < 10; ++i) {
    assert.equal(await singleton.is_loaded(i), false);
    await singleton.clear(i);
  }
  assert.equal(matches, 0);

  assert.equal(await singleton.get(1), 1);
  assert.equal(await singleton.is_loaded(1), true);
  assert.equal(await singleton.is_loaded(2), false);
  assert.ok(matches > 0);
});

void test("asks about and clears a tuple after its earlier requests", async () => {
  const singleton: VariadicMutableSingleton<number, [number]> =
    new VariadicMutableSingleton(async (x: number) => x);
  const stored: Promise<void> = singleton.set(1, 5);
  const loaded: Promise<boolean> = singleton.is_loaded(1);
  const cleared: Promise<void> = singleton.clear(1);
  const after: Promise<boolean> = singleton.is_loaded(1);
  await stored;
  assert.equal(await loaded, true);
  await cleared;
  assert.equal(await after, false);
});
