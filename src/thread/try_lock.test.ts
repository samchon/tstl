import assert from "node:assert/strict";
import { test } from "vitest";

import { ILockable } from "../base/thread/ILockable";
import { truthy } from "../internal/test/truthy";
import { Mutex } from "./Mutex";
import { try_lock } from "./try_lock";

void test("stops at the first busy mutex and keeps the earlier ones", async () => {
  const mutexes: Mutex[] = [new Mutex(), new Mutex(), new Mutex()];
  await mutexes[1].lock();
  assert.equal(await try_lock(...mutexes), 1);
  assert.deepEqual(
    await Promise.all(mutexes.map((mutex) => mutex.try_lock())),
    [false, false, true],
  );

  await mutexes[0].unlock();
  await mutexes[1].unlock();
  await mutexes[2].unlock();
  assert.equal(await try_lock(...mutexes), -1);
  assert.equal(await try_lock(), -1);
});

void test("reads each attempt by truthiness", async () => {
  const refused: Pick<ILockable, "try_lock"> = {
    try_lock: async (): Promise<boolean> => truthy(() => 0)(),
  };
  assert.equal(await try_lock(new Mutex(), refused), 1);
});
