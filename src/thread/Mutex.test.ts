import assert from "node:assert/strict";
import { test } from "vitest";

import { Mutex } from "./Mutex";

void test("grants the lock to one owner at a time, in request order", async () => {
  const mutex: Mutex = new Mutex();
  const log: string[] = [];
  await mutex.lock();
  const first: Promise<number> = mutex.lock().then(() => log.push("first"));
  const second: Promise<number> = mutex.lock().then(() => log.push("second"));
  assert.equal(await mutex.try_lock(), false);

  await mutex.unlock();
  await first;
  assert.deepEqual(log, ["first"]);
  await mutex.unlock();
  await second;
  await mutex.unlock();
  assert.deepEqual(log, ["first", "second"]);
  assert.equal(await mutex.try_lock(), true);
});

void test("names itself when unlocked while free", async () => {
  await assert.rejects(new Mutex().unlock(), {
    name: "InvalidArgument",
    message:
      "Error on std.Mutex.unlock(): this mutex is free on the unique lock.",
  });
});
