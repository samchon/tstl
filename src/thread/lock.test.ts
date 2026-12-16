import assert from "node:assert/strict";
import { test } from "vitest";

import { ILockable } from "../base/thread/ILockable";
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

void test("holds no mutex while it waits, so a holder can take the others", async () => {
  const first: Mutex = new Mutex();
  const second: Mutex = new Mutex();
  await first.lock();
  const all: Promise<void> = lock(first, second);

  // THE HOLDER OF first TAKES second, WHICH A HELD second WOULD DEADLOCK
  assert.equal(await second.try_lock(), true);
  await second.unlock();
  await first.unlock();
  await all;
  assert.deepEqual(
    [await first.try_lock(), await second.try_lock()],
    [false, false],
  );
});

void test("releases the acquired mutexes when a call rejects", async () => {
  const mutex: Mutex = new Mutex();
  const reject = async (): Promise<never> => {
    throw new Error("rejected");
  };
  const failing: ILockable = {
    lock: reject,
    try_lock: reject,
    unlock: async () => {},
  };
  await assert.rejects(lock(mutex, failing), { message: "rejected" });
  assert.equal(await mutex.try_lock(), true);
});
