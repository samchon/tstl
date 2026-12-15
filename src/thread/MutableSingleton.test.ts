import assert from "node:assert/strict";
import { test } from "vitest";

import { MutableSingleton } from "./MutableSingleton";

void test("shares one load among concurrent calls and caches it", async () => {
  let calls: number = 0;
  const singleton: MutableSingleton<number, [number]> = new MutableSingleton(
    async (x: number) => {
      await Promise.resolve();
      return x * 10 + ++calls;
    },
  );
  assert.equal(await singleton.is_loaded(), false);
  assert.deepEqual(
    await Promise.all([singleton.get(1), singleton.get(2), singleton.get(3)]),
    [11, 11, 11],
  );
  assert.equal(await singleton.get(4), 11);
  assert.equal(await singleton.is_loaded(), true);
});

void test("replaces the value by reload and set, and loads again after clear", async () => {
  let calls: number = 0;
  const singleton: MutableSingleton<number> = new MutableSingleton(
    async () => ++calls,
  );
  const reloaded: Promise<number> = singleton.reload();
  assert.equal(await singleton.get(), 1);
  assert.equal(await reloaded, 1);

  await singleton.set(7);
  assert.equal(await singleton.get(), 7);
  await singleton.clear();
  assert.equal(await singleton.is_loaded(), false);
  assert.equal(await singleton.get(), 2);
});

void test("stays unloaded after a failed load and retries it", async () => {
  let calls: number = 0;
  const singleton: MutableSingleton<number> = new MutableSingleton(async () => {
    if (++calls === 1) throw new Error("factory");
    return calls;
  });
  await assert.rejects(singleton.get(), { message: "factory" });
  assert.equal(await singleton.is_loaded(), false);
  assert.equal(await singleton.get(), 2);
});
