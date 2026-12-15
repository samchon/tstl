import assert from "node:assert/strict";
import { test } from "vitest";

import { Singleton } from "./Singleton";

void test("constructs once and ignores the arguments of later calls", () => {
  let calls: number = 0;
  const singleton: Singleton<number, [number]> = new Singleton((x: number) => {
    ++calls;
    return x * 2;
  });
  assert.equal(singleton.get(1), 2);
  assert.equal(singleton.get(5), 2);
  assert.equal(calls, 1);
});

void test("retries a factory that threw", () => {
  let calls: number = 0;
  const singleton: Singleton<number> = new Singleton(() => {
    if (++calls === 1) throw new Error("factory");
    return calls;
  });
  assert.throws(() => singleton.get(), { message: "factory" });
  assert.equal(singleton.get(), 2);
  assert.equal(singleton.get(), 2);
});
