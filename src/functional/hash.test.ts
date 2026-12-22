import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { Atomic } from "../internal/test/Atomic";
import { get_uid } from "./get_uid";
import { hash } from "./hash";

void test("hashes primitives, and objects through valueOf(), by value", () => {
  assert.equal(hash("ab"), hash("ab"));
  assert.equal(hash(new Date(5)), hash(new Date(5)));
  assert.notEqual(hash("ab"), hash("ba"));
  assert.notEqual(hash(true), hash(false));
  assert.equal(hash(1, 2), hash(1, 2));
  assert.notEqual(hash(1, 2), hash(2, 1));
});

void test("takes hashCode() of an object that has one", () => {
  assert.equal(hash(new Atomic(7)), 7);
  assert.equal(hash(new Atomic(7), 1), hash(new Atomic(7), 1));
  assert.notEqual(hash(new Atomic(7), 1), hash(new Atomic(8), 1));
});

void test("hashes other objects by identity", () => {
  const object: object = {};
  assert.equal(hash(object), hash(object));
  assert.notEqual(hash({}), hash({}));
  assert.notEqual(hash(null), hash(undefined));
});

void test("returns unsigned 32-bit integers", () => {
  const is_uint32 = (value: number): boolean => value === value >>> 0;
  for (const item of ["", "tstl", 0, -1, 3.5, true, null, undefined, {}])
    assert.ok(is_uint32(hash(item)));
  assert.ok(is_uint32(hash(1, "a", false, {}, null)));
  assert.ok(is_uint32(hash(new Atomic(-1), 1)));
});

void test("agrees with the published 32-bit FNV-1a hashes", () => {
  // https://www.rfc-editor.org/rfc/rfc9923.html#name-the-fnv-test-program
  assert.equal(hash(""), 0x811c9dc5);
  assert.equal(hash("a"), 0xe40c292c);
  assert.equal(hash("foobar"), 0xbf9cf968);
});

void test("hashes numbers, bigints and strings of one form alike", () => {
  assert.equal(hash(12), hash("12"));
  assert.equal(hash(BigInt(12)), hash("12"));
});

void test("tells the boundaries of its arguments apart", () => {
  const splits: unknown[][] = [
    ["abc"],
    ["a", "bc"],
    ["ab", "c"],
    ["a", "b", "c"],
    ["", "abc"],
    ["abc", ""],
  ];
  const hashes: number[] = splits.map((items) => hash(...items));
  assert.equal(new Set(hashes).size, splits.length);
  assert.notEqual(hash(1, 2), hash(12));
});

void test("hashes symbols by description", () => {
  assert.equal(hash(Symbol("x")), hash(Symbol("x")));
  const symbols: symbol[] = Array.from({ length: 100 }, (_, i) =>
    Symbol(`key-${i}`),
  );
  assert.equal(new Set(symbols.map((key) => hash(key))).size, symbols.length);
});

void test("spreads consecutive keys as evenly as random hashes do", () => {
  // N RANDOM HASHES LEAVE M * (1 - EXP(-N / M)) OF M BUCKETS IN USE
  const count: number = 10_000;
  const expected: number = count * (1 - Math.exp(-1));
  for (const key of [
    (i: number): number => i,
    (i: number): string => `key-${i}`,
    (i: number): number => i * 10,
  ]) {
    const used: Set<number> = new Set();
    for (let i: number = 0; i < count; ++i) used.add(hash(key(i)) % count);
    assert.ok(used.size > 0.95 * expected, String(used.size));
  }
});

void test("hashes objects of another realm and without a prototype", () => {
  const foreign: IForeign = runInNewContext(
    "({ plain: {}, coded: { hashCode: () => 7 } })",
  );
  assert.equal(hash(foreign.plain), hash(get_uid(foreign.plain)));
  assert.notEqual(hash(foreign.plain), hash(null));
  assert.equal(hash(foreign.coded), 7);

  const bare: object = Object.create(null);
  assert.equal(hash(bare), hash(get_uid(bare)));
  const frozen: object = Object.freeze({});
  assert.equal(hash(frozen), hash(get_uid(frozen)));
});

interface IForeign {
  plain: object;
  coded: object;
}
