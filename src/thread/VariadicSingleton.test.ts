import assert from "node:assert/strict";
import { test } from "vitest";

import { VariadicSingleton } from "./VariadicSingleton";

void test("constructs once per equal tuple of arguments", () => {
  let calls: number = 0;
  const singleton: VariadicSingleton<string, [number, string]> =
    new VariadicSingleton((x: number, y: string) => {
      ++calls;
      return `${y}${x}`;
    });
  assert.equal(singleton.get(1, "a"), "a1");
  assert.equal(singleton.get(1, "a"), "a1");
  assert.equal(singleton.get(2, "a"), "a2");
  assert.equal(calls, 2);
});

void test("groups tuples by the supplied hasher and predicate", () => {
  let calls: number = 0;
  const singleton: VariadicSingleton<number, [string]> = new VariadicSingleton(
    (key: string) => {
      ++calls;
      return key.length;
    },
    ([key]) => key.length,
    ([x], [y]) => x.toLowerCase() === y.toLowerCase(),
  );
  assert.equal(singleton.get("Key"), 3);
  assert.equal(singleton.get("KEY"), 3);
  assert.equal(singleton.get("kex"), 3);
  assert.equal(calls, 2);
});
