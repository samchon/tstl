import assert from "node:assert/strict";
import { test } from "vitest";

import { ILockable } from "../base/thread/ILockable";
import { Mutex } from "./Mutex";
import { try_lock } from "./try_lock";

void test("stops at the first busy mutex and releases the earlier ones", async () => {
  const mutexes: Mutex[] = [new Mutex(), new Mutex(), new Mutex()];
  await mutexes[1].lock();
  assert.equal(await try_lock(...mutexes), 1);
  assert.deepEqual(
    await Promise.all(mutexes.map((mutex) => mutex.try_lock())),
    [true, false, true],
  );

  await mutexes[0].unlock();
  await mutexes[1].unlock();
  await mutexes[2].unlock();
  assert.equal(await try_lock(...mutexes), -1);
  assert.equal(await try_lock(), -1);
});

void test("stops only at an attempt that resolves to false", async () => {
  for (const result of [0, "", null, undefined]) {
    // AN UNTYPED CALLER CAN RESOLVE THE ATTEMPT TO A NON-BOOLEAN
    const other: Pick<ILockable, "try_lock"> = {
      try_lock: (async () => result) as unknown as () => Promise<boolean>,
    };
    const mutex: Mutex = new Mutex();
    assert.equal(await try_lock(mutex, other), -1);
    assert.equal(await mutex.try_lock(), false);
  }
});
