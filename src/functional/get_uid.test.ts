import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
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

void test("numbers objects that admit no new property", async () => {
  const frozen: object = Object.freeze({});
  const sealed: object = Object.seal({});
  const uid: number = get_uid(frozen);
  assert.ok(uid > 0);
  assert.equal(get_uid(sealed), uid + 1);
  assert.equal(get_uid(frozen), uid);

  // ANOTHER COPY OF THE LIBRARY SEES THE SAME IDENTIFIER
  vi.resetModules();
  const copy: { get_uid: typeof get_uid } = await import("./get_uid");
  assert.equal(copy.get_uid(frozen), uid);

  // AN OBJECT KEEPS THE IDENTIFIER IT HAD BEFORE IT WAS FROZEN
  const object: object = {};
  const before: number = get_uid(object);
  assert.equal(get_uid(Object.freeze(object)), before);
});

void test("numbers objects of another realm and without a prototype", () => {
  const objects: object[] = [
    runInNewContext("({})"),
    runInNewContext("(function () {})"),
    Object.create(null),
    function (): void {},
  ];
  const uids: number[] = objects.map((obj) => get_uid(obj));
  for (const uid of uids) assert.ok(uid > 0);
  assert.equal(new Set(uids).size, objects.length);
  assert.deepEqual(
    objects.map((obj) => get_uid(obj)),
    uids,
  );
});

void test("reserves -1 for undefined and 0 for null", () => {
  assert.equal(get_uid(undefined), -1);
  assert.equal(get_uid(null), 0);
});
