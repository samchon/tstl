import assert from "node:assert/strict";
import { test } from "vitest";

import { InvalidArgument } from "../exception/InvalidArgument";
import { exercise_associative_container } from "../internal/test/exercise_associative_container";
import { Pair } from "../utility/Pair";
import { HashMultiMap } from "./HashMultiMap";
import { Vector } from "./Vector";

function entries(map: HashMultiMap<number, number>): Array<[number, number]> {
  return [...map].map((entry): [number, number] => [entry.first, entry.second]);
}

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new HashMultiMap<number, number>(),
      map: true,
      unique: false,
      ordered: false,
      seed,
      steps: 400,
    });
});

void test("keeps equal keys in insertion order", () => {
  const map: HashMultiMap<number, number> = new HashMultiMap();
  map.emplace(1, 1);
  map.emplace(2, 2);
  map.emplace(1, 3);
  const expected: Array<[number, number]> = [
    [1, 1],
    [2, 2],
    [1, 3],
  ];
  assert.deepEqual(entries(map), expected);
  assert.equal(map.find(1).next().first, 2);
  assert.deepEqual(entries(new HashMultiMap(map)), expected);

  const pairs: Array<Pair<number, number>> = expected.map(
    ([key, value]) => new Pair(key, value),
  );
  const pushed: HashMultiMap<number, number> = new HashMultiMap();
  pushed.push(...pairs);
  assert.deepEqual(entries(pushed), expected);
  const vector: Vector<Pair<number, number>> = new Vector(pairs);
  assert.deepEqual(
    entries(new HashMultiMap(vector.begin(), vector.end())),
    expected,
  );

  const merged: HashMultiMap<number, number> = new HashMultiMap();
  merged.emplace(1, 9);
  const source: HashMultiMap<number, number> = new HashMultiMap();
  source.push(new Pair(2, 8), new Pair(1, 7));
  merged.merge(source);
  assert.deepEqual(entries(merged), [
    [1, 9],
    [2, 8],
    [1, 7],
  ]);

  const backward: number[] = [];
  for (let it = map.rbegin(); !it.equals(map.rend()); it = it.next())
    backward.push(it.second);
  assert.deepEqual(backward, [3, 2, 1]);
  assert.equal(map.erase(map.find(1)).first, 2);
});

void test("erases every entry with a key, wherever it lies", () => {
  const map: HashMultiMap<number, number> = new HashMultiMap();
  map.push(new Pair(1, 1), new Pair(2, 2), new Pair(1, 3));
  assert.equal(map.erase(1), 2);
  assert.deepEqual(entries(map), [[2, 2]]);
});

void test("inserts an entry just before its hint", () => {
  const map: HashMultiMap<number, number> = new HashMultiMap();
  map.push(new Pair(1, 1), new Pair(2, 2));
  const it: HashMultiMap.Iterator<number, number> = map.emplace_hint(
    map.begin(),
    2,
    3,
  );
  assert.ok(it.equals(map.begin()));
  assert.deepEqual(entries(map), [
    [2, 3],
    [1, 1],
    [2, 2],
  ]);

  const other: HashMultiMap<number, number> = new HashMultiMap();
  other.push(new Pair(1, 1), new Pair(2, 2), new Pair(3, 3));
  other.emplace_hint(other.find(2), 3, 4);
  other.insert(other.end(), new Pair(1, 5));
  assert.deepEqual(entries(other), [
    [1, 1],
    [3, 4],
    [2, 2],
    [3, 3],
    [1, 5],
  ]);
});

void test("doubles its buckets when a range insertion overflows them", () => {
  const pairs: Array<Pair<number, number>> = Array.from(
    { length: 11 },
    (_, i: number) => new Pair(i, 0),
  );
  const pushed: HashMultiMap<number, number> = new HashMultiMap();
  pushed.push(...pairs);
  assert.equal(pushed.bucket_count(), 20);

  const vector: Vector<Pair<number, number>> = new Vector(pairs);
  const ranged: HashMultiMap<number, number> = new HashMultiMap(
    vector.begin(),
    vector.end(),
  );
  assert.equal(ranged.bucket_count(), 20);
  assert.equal(new HashMultiMap(ranged).bucket_count(), 20);

  const merged: HashMultiMap<number, number> = new HashMultiMap();
  merged.merge(ranged);
  assert.equal(merged.bucket_count(), 20);

  pushed.push(...pairs);
  assert.equal(pushed.bucket_count(), 40);
});

void test("hashes each key once and compares none on insertion", () => {
  let hashes: number = 0;
  let comparisons: number = 0;
  const hasher = (key: number): number => {
    ++hashes;
    return key;
  };
  const equal = (x: number, y: number): boolean => {
    ++comparisons;
    return x === y;
  };
  const map: HashMultiMap<number, number> = new HashMultiMap(hasher, equal);
  for (const key of [1, 2, 1, 3]) map.emplace(key, 0);
  assert.deepEqual([hashes, comparisons], [4, 0]);

  hashes = 0;
  comparisons = 0;
  const vector: Vector<Pair<number, number>> = new Vector(
    [1, 2, 1, 3].map((key: number) => new Pair(key, 0)),
  );
  void new HashMultiMap(vector.begin(), vector.end(), hasher, equal);
  assert.deepEqual([hashes, comparisons], [4, 0]);

  hashes = 0;
  comparisons = 0;
  map.find(1);
  assert.deepEqual([hashes, comparisons], [1, 1]);
});

void test("inserts without routing through the overridable hinted insertion", () => {
  const log: string[] = [];
  class Logged extends HashMultiMap<number, number> {
    public override emplace(
      key: number,
      val: number,
    ): HashMultiMap.Iterator<number, number> {
      log.push("emplace");
      return super.emplace(key, val);
    }
    public override emplace_hint(
      hint: HashMultiMap.Iterator<number, number>,
      key: number,
      val: number,
    ): HashMultiMap.Iterator<number, number> {
      log.push("emplace_hint");
      return super.emplace_hint(hint, key, val);
    }
    public override reserve(n: number): void {
      log.push(`reserve(${n})`);
      super.reserve(n);
    }
  }
  const map: Logged = new Logged();
  map.insert(new Pair(1, 1));
  assert.deepEqual(log, ["emplace"]);

  log.length = 0;
  for (let key: number = 0; key < 15; ++key) map.emplace(key, key);
  map.push(
    ...Array.from({ length: 20 }, (_, i: number) => new Pair(i, i)),
  );
  assert.deepEqual(log, [...new Array<string>(15).fill("emplace"), "reserve(40)"]);

  log.length = 0;
  map.insert(map.begin(), new Pair(4, 4));
  assert.deepEqual(log, ["emplace_hint"]);
});

void test("rejects a hint of another map, or an erased one", () => {
  const map: HashMultiMap<number, number> = new HashMultiMap();
  map.push(new Pair(1, 1), new Pair(2, 2));
  const other: HashMultiMap<number, number> = new HashMultiMap();
  other.emplace(1, 1);
  for (const hint of [other.begin(), other.end()])
    assert.throws(() => map.emplace_hint(hint, 5, 5), {
      name: InvalidArgument.name,
      message:
        "Error on std.HashMultiMap.insert(): parametric iterator is not this container's own.",
    });

  const erased: HashMultiMap.Iterator<number, number> = map.find(2);
  map.erase(erased);
  assert.throws(() => map.emplace_hint(erased, 1, 1), {
    name: InvalidArgument.name,
    message:
      "Error on std.HashMultiMap.insert(): parametric iterator, it already has been erased.",
  });
  assert.deepEqual(entries(map), [[1, 1]]);
});

void test("declares no member for grouping equal keys", () => {
  assert.equal(
    Object.getOwnPropertyNames(HashMultiMap.prototype).includes("_Group_end"),
    false,
  );
});
