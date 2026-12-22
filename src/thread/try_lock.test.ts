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

void test("releases the earlier mutexes when an attempt rejects", async () => {
  const mutex: Mutex = new Mutex();
  const failing: Pick<ILockable, "try_lock"> = {
    try_lock: async () => {
      throw new Error("rejected");
    },
  };
  await assert.rejects(try_lock(mutex, failing), { message: "rejected" });
  assert.equal(await mutex.try_lock(), true);
});

void test("keeps an acquired lock that has no unlock()", async () => {
  const mutex: Mutex = new Mutex();
  const busy: Mutex = new Mutex();
  await busy.lock();

  // ONLY try_lock() OF mutex IS GIVEN, SO NOTHING CAN RELEASE IT
  const unreleasable: Pick<ILockable, "try_lock"> = {
    try_lock: () => mutex.try_lock(),
  };
  assert.equal(await try_lock(unreleasable, busy), 1);
  assert.equal(await mutex.try_lock(), false);
});

void test("releases every earlier mutex when one release rejects", async () => {
  const mutex: Mutex = new Mutex();
  const busy: Mutex = new Mutex();
  await busy.lock();
  const stuck = (message: string): Pick<ILockable, "try_lock" | "unlock"> => ({
    try_lock: async () => true,
    unlock: async () => {
      throw new Error(message);
    },
  });

  // THE LAST ACQUIRED ONE IS RELEASED FIRST, AND ITS ERROR PROPAGATES
  await assert.rejects(
    try_lock(mutex, stuck("earlier"), stuck("later"), busy),
    { message: "later" },
  );
  assert.equal(await mutex.try_lock(), true);
  await mutex.unlock();

  // THE REASON THE ACQUISITION FAILED COMES BEFORE THAT OF THE RELEASE
  const failing: Pick<ILockable, "try_lock"> = {
    try_lock: async () => {
      throw new Error("rejected");
    },
  };
  await assert.rejects(try_lock(mutex, stuck("release"), failing), {
    message: "rejected",
  });
  assert.equal(await mutex.try_lock(), true);
});
