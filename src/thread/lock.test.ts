import assert from "node:assert/strict";
import { test } from "vitest";

import { Mutex } from "./Mutex";
import { lock } from "./lock";

void test("resolves once every mutex is acquired", async () => {
  const first: Mutex = new Mutex();
  const second: Mutex = new Mutex();
  await second.lock();
  let acquired: boolean = false;
  const all: Promise<void> = lock(first, second).then(() => {
    acquired = true;
  });

  assert.equal(await first.try_lock(), false);
  assert.equal(acquired, false);
  await second.unlock();
  await all;
  assert.equal(await second.try_lock(), false);
});
