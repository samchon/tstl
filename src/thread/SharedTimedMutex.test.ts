import assert from "node:assert/strict";
import { afterEach, beforeEach, test, vi } from "vitest";

import { InvalidArgument } from "../exception/InvalidArgument";
import { SharedTimedMutex } from "./SharedTimedMutex";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

void test("shares among readers and queues readers behind a waiting writer", async () => {
  const mutex: SharedTimedMutex = new SharedTimedMutex();
  const log: string[] = [];
  await mutex.lock_shared();
  assert.equal(await mutex.try_lock_shared(), true);
  assert.equal(await mutex.try_lock(), false);

  const writer: Promise<number> = mutex.lock().then(() => log.push("writer"));
  const reader: Promise<number> = mutex
    .lock_shared()
    .then(() => log.push("reader"));
  assert.equal(await mutex.try_lock_shared(), false);

  await mutex.unlock_shared();
  await vi.advanceTimersByTimeAsync(0);
  assert.deepEqual(log, []);
  await mutex.unlock_shared();
  await writer;
  assert.deepEqual(log, ["writer"]);

  await mutex.unlock();
  await reader;
  assert.deepEqual(log, ["writer", "reader"]);
  await mutex.unlock_shared();
  assert.equal(await mutex.try_lock(), true);
});

void test("leaves no timer behind a timed request that was granted", async () => {
  const mutex: SharedTimedMutex = new SharedTimedMutex();
  await mutex.lock();
  const writer: Promise<boolean> = mutex.try_lock_for(1_000);
  const readers: Promise<boolean>[] = [
    mutex.try_lock_shared_for(1_000),
    mutex.try_lock_shared_until(new Date(Date.now() + 1_000)),
  ];
  assert.equal(vi.getTimerCount(), 3);

  await mutex.unlock();
  assert.equal(await writer, true);
  assert.equal(vi.getTimerCount(), 2);
  await mutex.unlock();
  assert.deepEqual(await Promise.all(readers), [true, true]);
  assert.equal(vi.getTimerCount(), 0);
});

void test("releases every reader queued behind a writer, but no writer after them", async () => {
  const mutex: SharedTimedMutex = new SharedTimedMutex();
  const log: string[] = [];
  await mutex.lock();
  void mutex.lock_shared().then(() => log.push("r1"));
  void mutex.lock_shared().then(() => log.push("r2"));
  void mutex.lock().then(() => log.push("w2"));

  await mutex.unlock();
  await vi.advanceTimersByTimeAsync(0);
  assert.deepEqual(log, ["r1", "r2"]);

  await mutex.unlock_shared();
  await vi.advanceTimersByTimeAsync(0);
  assert.deepEqual(log, ["r1", "r2"]);
  await mutex.unlock_shared();
  await vi.advanceTimersByTimeAsync(0);
  assert.deepEqual(log, ["r1", "r2", "w2"]);
});

void test("times a writer out and passes its turn to the readers behind it", async () => {
  const mutex: SharedTimedMutex = new SharedTimedMutex();
  await mutex.lock_shared();
  const log: string[] = [];
  const writer: Promise<boolean> = mutex.try_lock_for(50);
  void mutex.lock_shared().then(() => log.push("reader"));

  await vi.advanceTimersByTimeAsync(49);
  assert.deepEqual(log, []);
  await vi.advanceTimersByTimeAsync(1);
  assert.equal(await writer, false);
  assert.deepEqual(log, ["reader"]);

  await mutex.unlock_shared();
  await mutex.unlock_shared();
  assert.equal(await mutex.try_lock(), true);
});

void test("keeps a writer that a timed out reader was queued in front of", async () => {
  const mutex: SharedTimedMutex = new SharedTimedMutex();
  await mutex.lock();
  const reader: Promise<boolean> = mutex.try_lock_shared_for(50);
  const log: string[] = [];
  void mutex.lock().then(() => log.push("writer"));

  let settled: boolean | undefined;
  void reader.then((value) => {
    settled = value;
  });
  await vi.advanceTimersByTimeAsync(49);
  assert.equal(settled, undefined);
  await vi.advanceTimersByTimeAsync(1);
  assert.equal(settled, false);
  assert.deepEqual(log, []);

  await mutex.unlock();
  await vi.advanceTimersByTimeAsync(0);
  assert.deepEqual(log, ["writer"]);
  assert.equal(await mutex.try_lock_shared(), false);
});

void test("keeps a waiting writer queued when a reader behind it times out", async () => {
  const mutex: SharedTimedMutex = new SharedTimedMutex();
  await mutex.lock();
  const log: string[] = [];
  void mutex.lock().then(() => log.push("writer"));
  const reader: Promise<boolean> = mutex.try_lock_shared_for(50);

  await vi.advanceTimersByTimeAsync(50);
  assert.equal(await reader, false);
  assert.deepEqual(log, []);
  await mutex.unlock();
  await vi.advanceTimersByTimeAsync(0);
  assert.deepEqual(log, ["writer"]);
});
void test("grants a timed lock released before its deadline, and keeps it after", async () => {
  const mutex: SharedTimedMutex = new SharedTimedMutex();
  await mutex.lock();
  const writer: Promise<boolean> = mutex.try_lock_until(
    new Date(Date.now() + 50),
  );
  await vi.advanceTimersByTimeAsync(20);
  await mutex.unlock();
  assert.equal(await writer, true);

  await vi.advanceTimersByTimeAsync(100);
  assert.equal(await mutex.try_lock_shared(), false);
  const readers: Promise<boolean>[] = [
    mutex.try_lock_shared_until(new Date(Date.now() + 50)),
    mutex.try_lock_shared_for(50),
  ];
  await mutex.unlock();
  assert.deepEqual(await Promise.all(readers), [true, true]);
  await vi.advanceTimersByTimeAsync(50);
  assert.equal(await mutex.try_lock(), false);
  await mutex.unlock_shared();
  await mutex.unlock_shared();
  assert.equal(await mutex.try_lock(), true);

  const late: Promise<boolean> = mutex.try_lock_for(0);
  await vi.advanceTimersByTimeAsync(0);
  assert.equal(await late, false);
});

void test("acquires a free mutex at once by every timed method", async () => {
  const mutex: SharedTimedMutex = new SharedTimedMutex();
  assert.equal(await mutex.try_lock_shared_for(0), true);
  await mutex.unlock_shared();
  assert.equal(await mutex.try_lock_for(0), true);
  await mutex.unlock();
});

void test("rejects an unlock that does not match the held mode", async () => {
  const mutex: SharedTimedMutex = new SharedTimedMutex();
  await assert.rejects(mutex.unlock(), InvalidArgument);
  await assert.rejects(mutex.unlock_shared(), InvalidArgument);

  await mutex.lock_shared();
  await assert.rejects(mutex.unlock(), {
    message:
      "Error on std.SharedTimedMutex.unlock(): this mutex is free on the unique lock.",
  });
  await mutex.unlock_shared();
  await mutex.lock();
  await assert.rejects(mutex.unlock_shared(), {
    message:
      "Error on std.SharedTimedMutex.unlock_shared(): this mutex is free on the shared lock.",
  });
});

void test("tries once without waiting for a deadline that has passed", async () => {
  const mutex: SharedTimedMutex = new SharedTimedMutex();
  await mutex.lock();
  const past: Date = new Date(Date.now());
  for (const ms of [0, -1, NaN]) {
    assert.equal(await mutex.try_lock_for(ms), false);
    assert.equal(await mutex.try_lock_shared_for(ms), false);
  }
  assert.equal(await mutex.try_lock_until(past), false);
  assert.equal(await mutex.try_lock_shared_until(past), false);
  assert.equal(vi.getTimerCount(), 0);

  // NONE OF THEM IS LEFT IN THE QUEUE
  await mutex.unlock();
  assert.equal(await mutex.try_lock_shared_for(0), true);
  assert.equal(await mutex.try_lock_shared_until(past), true);
});

void test("waits for an infinite time without a timer", async () => {
  const mutex: SharedTimedMutex = new SharedTimedMutex();
  await mutex.lock();
  const writer: Promise<boolean> = mutex.try_lock_for(Infinity);
  const reader: Promise<boolean> = mutex.try_lock_shared_for(Infinity);
  await vi.advanceTimersByTimeAsync(1_000);
  assert.equal(vi.getTimerCount(), 0);
  await mutex.unlock();
  assert.equal(await writer, true);
  await mutex.unlock();
  assert.equal(await reader, true);
});

void test("grants the readers only when the last writer before them times out", async () => {
  const mutex: SharedTimedMutex = new SharedTimedMutex();
  await mutex.lock_shared();
  const log: string[] = [];
  void mutex.try_lock_for(50).then(() => log.push("w50"));
  void mutex.try_lock_for(100).then(() => log.push("w100"));
  void mutex.lock_shared().then(() => log.push("r1"));
  void mutex.lock_shared().then(() => log.push("r2"));

  await vi.advanceTimersByTimeAsync(50);
  assert.deepEqual(log, ["w50"]);
  await vi.advanceTimersByTimeAsync(50);
  assert.deepEqual(new Set(log), new Set(["w50", "w100", "r1", "r2"]));
  assert.equal(log.length, 4);
});
