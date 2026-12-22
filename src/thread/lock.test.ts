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

void test("completes concurrent calls that take the mutexes in rotated orders", async () => {
  for (const count of [2, 3]) {
    // A LIVELOCK SPINS IN MICROTASKS, WHICH STARVES EVERY TIMER, SO A BUDGET
    // OF ATTEMPTS REJECTS IT INSTEAD OF A TIMEOUT
    let attempts: number = 0;
    const attempt = (): void => {
      if (++attempts > 10_000) throw new Error("livelock");
    };
    const mutexes: ILockable[] = Array.from({ length: count }, () => {
      const mutex: Mutex = new Mutex();
      return {
        lock: async () => {
          attempt();
          await mutex.lock();
        },
        try_lock: async () => {
          attempt();
          return await mutex.try_lock();
        },
        unlock: () => mutex.unlock(),
      };
    });

    // EACH ACTOR STARTS FROM ANOTHER MUTEX, THREE ROUNDS EACH
    const rounds: number[] = [];
    await Promise.all(
      mutexes.map(async (_, actor: number) => {
        const order: ILockable[] = mutexes.map(
          (__, i: number) => mutexes[(actor + i) % count],
        );
        for (let round: number = 0; round < 3; ++round) {
          await lock(...order);
          for (const mutex of order) await mutex.unlock();
          rounds.push(actor);
        }
      }),
    );
    assert.equal(rounds.length, count * 3);
  }
});

void test("requests every lock at once when one cannot be released", async () => {
  const mutex: Mutex = new Mutex();
  const other: Mutex = new Mutex();
  await other.lock();

  // WITHOUT try_lock() AND unlock(), IT HOLDS mutex WHILE WAITING FOR other
  const all: Promise<void> = lock(mutex, { lock: () => other.lock() });
  assert.equal(await mutex.try_lock(), false);
  await other.unlock();
  await all;
  assert.equal(await other.try_lock(), false);
});

void test("releases every mutex when one release rejects", async () => {
  const mutex: Mutex = new Mutex();
  const busy: Mutex = new Mutex();
  const stuck: ILockable = {
    lock: async () => {},
    try_lock: async () => true,
    unlock: async () => {
      throw new Error("stuck");
    },
  };

  // stuck IS RELEASED BEFORE mutex
  await busy.lock();
  await assert.rejects(lock(mutex, stuck, busy), { message: "stuck" });
  assert.equal(await mutex.try_lock(), true);
  await mutex.unlock();

  // THE REASON THE ACQUISITION FAILED COMES BEFORE THAT OF THE RELEASE
  const failing: ILockable = {
    ...stuck,
    try_lock: async () => {
      throw new Error("rejected");
    },
  };
  await assert.rejects(lock(mutex, stuck, failing), { message: "rejected" });
  assert.equal(await mutex.try_lock(), true);
});
