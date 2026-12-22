import assert from "node:assert/strict";
import { test, vi } from "vitest";

import { InvalidArgument } from "../exception/InvalidArgument";
import { exercise_associative_container } from "../internal/test/exercise_associative_container";
import { HashMultiSet } from "./HashMultiSet";
import { Vector } from "./Vector";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new HashMultiSet<number>(),
      map: false,
      unique: false,
      ordered: false,
      seed,
      steps: 400,
    });
});

void test("keeps equal keys in insertion order", () => {
  const set: HashMultiSet<number> = new HashMultiSet();
  for (const key of [1, 2, 1]) set.insert(key);
  assert.deepEqual([...set], [1, 2, 1]);
  assert.equal(set.find(1).next().value, 2);
  assert.deepEqual([...new HashMultiSet(set)], [1, 2, 1]);
  assert.equal(JSON.stringify(set), "[1,2,1]");

  const pushed: HashMultiSet<number> = new HashMultiSet();
  pushed.push(1, 2, 1);
  assert.deepEqual([...pushed], [1, 2, 1]);
  const vector: Vector<number> = new Vector([1, 2, 1]);
  assert.deepEqual(
    [...new HashMultiSet(vector.begin(), vector.end())],
    [1, 2, 1],
  );

  const backward: number[] = [];
  for (let it = set.rbegin(); !it.equals(set.rend()); it = it.next())
    backward.push(it.value);
  assert.deepEqual(backward, [1, 2, 1]);
  assert.equal(set.erase(set.find(1)).value, 2);
});

void test("erases every element equal to a key, wherever it lies", () => {
  const set: HashMultiSet<number> = new HashMultiSet();
  set.push(1, 2, 1);
  assert.equal(set.erase(1), 2);
  assert.deepEqual([...set], [2]);
});

void test("erases equal elements without searching their bucket for each", () => {
  const count: number = 1_000;
  const create = (): HashMultiSet<number> => {
    const set: HashMultiSet<number> = new HashMultiSet();
    set.push(...new Array<number>(count).fill(1), 2);
    return set;
  };

  // indexOf() AND splice() VISIT UP TO THE WHOLE BUCKET
  let visits: number = 0;
  const spies = (["indexOf", "splice"] as const).map((method) => {
    const original = Array.prototype[method] as (...args: unknown[]) => unknown;
    return vi
      .spyOn(Array.prototype, method)
      .mockImplementation(function (
        this: unknown[],
        ...args: unknown[]
      ): never {
        visits += this.length;
        return original.apply(this, args) as never;
      });
  });
  try {
    const by_key: HashMultiSet<number> = create();
    assert.equal(by_key.erase(1), count);
    assert.deepEqual([...by_key], [2]);

    const by_range: HashMultiSet<number> = create();
    by_range.erase(by_range.begin().next(), by_range.end().prev());
    assert.deepEqual([...by_range], [1, 2]);
    assert.deepEqual([by_range.count(1), by_range.count(2)], [1, 1]);
  } finally {
    for (const spy of spies) spy.mockRestore();
  }
  assert.ok(visits <= 10 * count, String(visits));
});

void test("inserts an element just before its hint", () => {
  const set: HashMultiSet<number> = new HashMultiSet();
  set.push(1, 2);
  const it: HashMultiSet.Iterator<number> = set.insert(set.begin(), 2);
  assert.ok(it.equals(set.begin()));
  assert.deepEqual([...set], [2, 1, 2]);

  const other: HashMultiSet<number> = new HashMultiSet();
  other.push(1, 2, 3);
  other.insert(other.find(2), 3);
  other.insert(other.end(), 1);
  assert.deepEqual([...other], [1, 3, 2, 3, 1]);
});

void test("doubles its buckets when a range insertion overflows them", () => {
  const keys: number[] = Array.from({ length: 11 }, (_, i: number) => i);
  const pushed: HashMultiSet<number> = new HashMultiSet();
  pushed.push(...keys);
  assert.equal(pushed.bucket_count(), 20);

  const vector: Vector<number> = new Vector(keys);
  const ranged: HashMultiSet<number> = new HashMultiSet(
    vector.begin(),
    vector.end(),
  );
  assert.equal(ranged.bucket_count(), 20);
  assert.equal(new HashMultiSet(ranged).bucket_count(), 20);

  const merged: HashMultiSet<number> = new HashMultiSet();
  merged.merge(ranged);
  assert.equal(merged.bucket_count(), 20);

  pushed.push(...keys);
  assert.equal(pushed.bucket_count(), 40);
});

void test("hashes each element once and compares none on insertion", () => {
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
  const set: HashMultiSet<number> = new HashMultiSet(hasher, equal);
  for (const key of [1, 2, 1, 3]) set.insert(key);
  assert.deepEqual([hashes, comparisons], [4, 0]);

  hashes = 0;
  comparisons = 0;
  const vector: Vector<number> = new Vector([1, 2, 1, 3]);
  void new HashMultiSet(vector.begin(), vector.end(), hasher, equal);
  assert.deepEqual([hashes, comparisons], [4, 0]);

  hashes = 0;
  comparisons = 0;
  set.find(1);
  assert.deepEqual([hashes, comparisons], [1, 1]);
});

void test("inserts without routing through another overridable insertion", () => {
  const log: string[] = [];
  class Logged extends HashMultiSet<number> {
    public override reserve(n: number): void {
      log.push(`reserve(${n})`);
      super.reserve(n);
    }
    protected override _Insert_by_key(
      key: number,
    ): HashMultiSet.Iterator<number> {
      log.push("key");
      return super._Insert_by_key(key);
    }
    protected override _Insert_by_hint(
      hint: HashMultiSet.Iterator<number>,
      key: number,
    ): HashMultiSet.Iterator<number> {
      log.push("hint");
      return super._Insert_by_hint(hint, key);
    }
  }
  const set: Logged = new Logged();
  for (let key: number = 0; key < 16; ++key) set.insert(key);
  assert.deepEqual(log, new Array<string>(16).fill("key"));

  log.length = 0;
  set.push(...Array.from({ length: 20 }, (_, i: number) => i));
  assert.deepEqual(log, ["reserve(40)"]);

  log.length = 0;
  set.insert(set.begin(), 4);
  assert.deepEqual(log, ["hint"]);
});

void test("rejects a hint of another set, or an erased one", () => {
  const set: HashMultiSet<number> = new HashMultiSet();
  set.push(1, 2);
  const other: HashMultiSet<number> = new HashMultiSet();
  other.push(1);
  for (const hint of [other.begin(), other.end()])
    assert.throws(() => set.insert(hint, 5), {
      name: InvalidArgument.name,
      message:
        "Error on std.HashMultiSet.insert(): parametric iterator is not this container's own.",
    });

  const erased: HashMultiSet.Iterator<number> = set.find(2);
  set.erase(erased);
  assert.throws(() => set.insert(erased, 1), {
    name: InvalidArgument.name,
    message:
      "Error on std.HashMultiSet.insert(): parametric iterator, it already has been erased.",
  });
  assert.deepEqual([...set], [1]);
});

void test("declares no member for grouping equal keys", () => {
  assert.equal(
    Object.getOwnPropertyNames(HashMultiSet.prototype).includes("_Group_end"),
    false,
  );
});
