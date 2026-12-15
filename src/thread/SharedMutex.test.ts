import assert from "node:assert/strict";
import { test } from "vitest";

import { SharedMutex } from "./SharedMutex";

void test("shares the lock among readers and excludes a writer", async () => {
  const mutex: SharedMutex = new SharedMutex();
  await mutex.lock_shared();
  assert.equal(await mutex.try_lock_shared(), true);
  assert.equal(await mutex.try_lock(), false);

  const writer: Promise<void> = mutex.lock();
  await mutex.unlock_shared();
  await mutex.unlock_shared();
  await writer;
  assert.equal(await mutex.try_lock_shared(), false);
  await mutex.unlock();
  assert.equal(await mutex.try_lock(), true);
});

void test("names itself when unlocked in a mode it is not held in", async () => {
  const mutex: SharedMutex = new SharedMutex();
  await assert.rejects(mutex.unlock_shared(), {
    message:
      "Error on std.SharedMutex.unlock_shared(): this mutex is free on the shared lock.",
  });
});
