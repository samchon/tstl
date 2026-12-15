import assert from "node:assert/strict";
import { test, vi } from "vitest";

import { get_uid } from "./get_uid";

void test("numbers each object once, in order, without a visible key", () => {
  const x: object = {};
  const y: object = {};
  const uid: number = get_uid(x);
  assert.ok(get_uid(y) > uid);
  assert.equal(get_uid(x), uid);
  assert.deepEqual(Object.keys(x), []);
  assert.equal(JSON.stringify(x), "{}");
});

void test("shares one counter with another copy of the library", async () => {
  const before: number = get_uid({});
  vi.resetModules();
  const copy: { get_uid: typeof get_uid } = await import("./get_uid");
  const issued: number = copy.get_uid({});
  assert.equal(issued, before + 1);
  assert.equal(get_uid({}), issued + 1);
});

void test("reserves -1 for undefined and 0 for null", () => {
  assert.equal(get_uid(undefined), -1);
  assert.equal(get_uid(null), 0);
});
