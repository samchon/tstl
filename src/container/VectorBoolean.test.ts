import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
import { test } from "vitest";

import { NativeArrayIterator } from "../internal/iterator/disposable/NativeArrayIterator";
import { SeededRandom } from "../internal/test/SeededRandom";
import { exercise_linear_container } from "../internal/test/exercise_linear_container";
import { VectorBoolean } from "./VectorBoolean";

void test("matches a boolean array model through random edits", () => {
  for (const seed of [1, 2, 3])
    exercise_linear_container({
      container: new VectorBoolean(),
      sample: (random: SeededRandom) => random.integer(0, 2) === 0,
      fill: false,
      seed,
      steps: 800,
    });
});

void test("builds from an array longer than the call-argument limit", () => {
  // 200,000 ITEMS OUTNUMBER THE CALL ARGUMENTS V8 ACCEPTS
  const model: boolean[] = Array.from(
    { length: 200_000 },
    (_, i: number) => i % 3 === 0,
  );
  const vector: VectorBoolean = new VectorBoolean(model);
  assert.equal(vector.size(), 200_000);
  assert.deepEqual(
    [vector.at(0), vector.at(1), vector.at(199_998), vector.at(199_999)],
    [true, false, true, false],
  );
});

void test("rewrites single elements", () => {
  const model: boolean[] = [true, true, true, false, false, true];
  const vector: VectorBoolean = new VectorBoolean(model);
  for (const [index, value] of [
    [1, false],
    [0, false],
    [2, false],
    [5, false],
    [4, true],
    [3, true],
    [1, true],
  ] as const) {
    vector.set(index, value);
    model[index] = value;
    assert.deepEqual(vector.toJSON(), model, `set(${index}, ${value})`);
  }
});

void test("flips every element and swaps or copies storage", () => {
  const source: VectorBoolean = new VectorBoolean([true, false, false, true]);
  const copy: VectorBoolean = new VectorBoolean(source);
  source.flip();
  assert.deepEqual(source.toJSON(), [false, true, true, false]);
  assert.deepEqual(copy.toJSON(), [true, false, false, true]);

  source.swap(copy);
  assert.deepEqual(source.toJSON(), [true, false, false, true]);
  assert.deepEqual(copy.toJSON(), [false, true, true, false]);
  assert.equal(copy.begin().source(), copy);
  assert.deepEqual(new VectorBoolean(3, true).toJSON(), [true, true, true]);
});

void test("builds an empty vector from one argument other than an array or vector", () => {
  assert.deepEqual(new VectorBoolean(5 as never).toJSON(), []);
  assert.deepEqual(new VectorBoolean(undefined as never).toJSON(), []);
});

void test("takes an array of another realm", () => {
  const foreign: boolean[] = runInNewContext("[true, false, true]");
  assert.equal(foreign instanceof Array, false);
  assert.deepEqual(new VectorBoolean(foreign).toJSON(), [true, false, true]);
});

void test("moves and fills elements across the words of its storage", () => {
  const random: SeededRandom = new SeededRandom(4);
  const draw = (n: number): boolean[] =>
    random.integers(n, 0, 1).map((bit: number) => bit === 1);
  for (const index of [0, 1, 31, 32, 33, 70])
    for (const n of [0, 1, 31, 32, 33, 100]) {
      const model: boolean[] = draw(70);
      const vector: VectorBoolean = new VectorBoolean(model);
      const label: string = `${n} at ${index}`;

      for (const value of [true, false]) {
        const it: VectorBoolean.Iterator = vector.insert(
          vector.nth(index),
          n,
          value,
        );
        model.splice(index, 0, ...new Array<boolean>(n).fill(value));
        assert.equal(it.index(), index);
        assert.deepEqual(vector.toJSON(), model, `fill ${label}`);
      }

      const items: VectorBoolean = new VectorBoolean(draw(n));
      vector.insert(vector.nth(index), items.begin(), items.end());
      model.splice(index, 0, ...items.toJSON());
      assert.deepEqual(vector.toJSON(), model, `insert ${label}`);

      vector.erase(vector.nth(index), vector.nth(index + n));
      model.splice(index, n);
      assert.deepEqual(vector.toJSON(), model, `erase ${label}`);

      vector.flip();
      assert.deepEqual(
        vector.toJSON(),
        model.map((value: boolean) => !value),
        `flip ${label}`,
      );
    }
});

void test("inserts a range of its own elements", () => {
  const vector: VectorBoolean = new VectorBoolean([true, false, false]);
  vector.insert(vector.nth(1), vector.begin(), vector.end());
  assert.deepEqual(vector.toJSON(), [true, true, false, false, false, false]);
});

void test("writes over what it held before a clear or a shrink", () => {
  const vector: VectorBoolean = new VectorBoolean(40, true);
  vector.clear();
  assert.equal(vector.empty(), true);
  vector.resize(40);
  assert.deepEqual(vector.toJSON(), new Array<boolean>(40).fill(false));

  vector.assign(40, true);
  vector.resize(1);
  vector.push_back(false);
  vector.resize(3);
  assert.deepEqual(vector.toJSON(), [true, false, false]);
});

void test("stays unchanged when an inserted range throws", () => {
  const items: boolean[] = [true, true, true];
  Object.defineProperty(items, 1, {
    get: () => {
      throw new Error("read");
    },
  });
  const model: boolean[] = [true, false, true];
  const vector: VectorBoolean = new VectorBoolean(model);
  for (const pos of [vector.nth(1), vector.end()])
    assert.throws(
      () =>
        vector.insert(
          pos,
          new NativeArrayIterator(items, 0),
          new NativeArrayIterator(items, 3),
        ),
      { message: "read" },
    );
  assert.deepEqual(vector.toJSON(), model);
});
