import assert from "node:assert/strict";

import { Pair } from "../../utility/Pair";
import { NativeArrayIterator } from "../iterator/disposable/NativeArrayIterator";
import { SeededRandom } from "./SeededRandom";

/**
 * Drive a set or map through seeded random mutations, comparing it with an
 * array model after every step.
 *
 * Keys come from a small domain, so unique containers meet duplicates and
 * multi containers hold runs of equal keys. A map stores the step number as
 * the value, so the model can tell equal keys apart and check their order.
 *
 * Ordered containers must match the model's order, with equal keys in
 * insertion order, and answer `lower_bound`, `upper_bound` and `equal_range`
 * as the model does. Hashed containers must hold the same elements, keep
 * equal keys adjacent and respect their maximum load factor.
 *
 * @param props.create Creates an empty container of the kind under test.
 * @param props.map Whether the container stores key-value entries.
 * @param props.unique Whether the container rejects equal keys.
 * @param props.ordered Whether the container keeps keys sorted.
 */
export function exercise_associative_container(props: {
  create: () => any;
  map: boolean;
  unique: boolean;
  ordered: boolean;
  seed: number;
  steps: number;
}): void {
  const random: SeededRandom = new SeededRandom(props.seed);
  const container: any = props.create();
  const model: Entry[] = [];
  const domain: number = 24;

  const element = (entry: Entry): any =>
    props.map ? new Pair(entry[0], entry[1]) : entry[0];
  const read = (it: any): Entry =>
    props.map ? [it.first, it.second] : [it.value, it.value];
  const make = (value: number): Entry => [
    random.integer(0, domain - 1),
    props.map ? value : -1,
  ];
  const normalize = (entry: Entry): Entry =>
    props.map ? entry : [entry[0], entry[0]];
  const elements = (source: any): Entry[] => {
    const output: Entry[] = [];
    for (let it = source.begin(); !it.equals(source.end()); it = it.next())
      output.push(read(it));
    return output;
  };
  const position = (index: number): any => {
    let it: any = container.begin();
    for (let i: number = 0; i < index; ++i) it = it.next();
    return it;
  };
  const lower = (key: number): number => {
    const index: number = model.findIndex((entry: Entry) => entry[0] >= key);
    return index === -1 ? model.length : index;
  };
  const upper = (key: number): number => {
    const index: number = model.findIndex((entry: Entry) => entry[0] > key);
    return index === -1 ? model.length : index;
  };
  const has = (key: number): boolean =>
    model.some((entry: Entry) => entry[0] === key);

  // Record an insertion in the model, reporting whether it took place.
  const admit = (entry: Entry): boolean => {
    if (props.unique && has(entry[0])) return false;
    if (props.ordered) model.splice(upper(entry[0]), 0, entry);
    else model.push(entry);
    return true;
  };
  const check_inserted = (it: any, entry: Entry, admitted: boolean): void => {
    if (admitted) assert.deepEqual(read(it), normalize(entry));
    else assert.equal(read(it)[0], entry[0]);
  };

  const operations: Record<string, (step: number) => void> = {
    insert: (step: number) => {
      const entry: Entry = make(step);
      const ret: any = props.map
        ? container.emplace(entry[0], entry[1])
        : container.insert(entry[0]);
      const admitted: boolean = admit(entry);
      if (props.unique) {
        assert.equal(ret.second, admitted);
        check_inserted(ret.first, entry, admitted);
      } else check_inserted(ret, entry, admitted);
    },
    insert_hint: (step: number) => {
      const entry: Entry = make(step);
      const hint: any = position(random.integer(0, container.size()));
      const it: any = props.map
        ? container.emplace_hint(hint, entry[0], entry[1])
        : container.insert(hint, entry[0]);
      check_inserted(it, entry, admit(entry));
    },
    insert_range: (step: number) => {
      const entries: Entry[] = [];
      for (let i: number = random.integer(0, 4); i > 0; --i)
        entries.push(make(step * 10 + i));
      const items: any[] = entries.map(element);
      if (random.integer(0, 1) === 0)
        container.insert(
          new NativeArrayIterator(items, 0),
          new NativeArrayIterator(items, items.length),
        );
      else container.push(...items);
      for (const entry of entries) admit(entry);
    },
    erase_key: () => {
      const key: number = random.integer(0, domain - 1);
      const count: number = model.filter((e: Entry) => e[0] === key).length;
      assert.equal(container.erase(key), count);
      remove((entry: Entry) => entry[0] === key);
    },
    erase_iterator: () => {
      if (model.length === 0) return;
      const index: number = random.integer(0, model.length - 1);
      const it: any = position(index);
      const target: Entry = read(it);
      const next: any = container.erase(it);
      if (props.ordered) assert.ok(next.equals(position(index)));
      remove_one(target);
    },
    erase_range: () => {
      const first: number = random.integer(0, model.length);
      const last: number = random.integer(first, Math.min(model.length, first + 5));
      const targets: Entry[] = [];
      for (let i: number = first; i < last; ++i) targets.push(read(position(i)));
      const it: any = container.erase(position(first), position(last));
      assert.ok(it.equals(position(first)));
      for (const target of targets) remove_one(target);
    },
    swap: (step: number) => {
      const other: any = props.create();
      const entry: Entry = make(step);
      other.push(element(entry));
      container.swap(other);
      assert.deepEqual(elements(container), [normalize(entry)]);
      assert.equal(container.begin().source(), container);
      container.swap(other);
      assert.equal(other.size(), 1);
    },
    merge: (step: number) => {
      const other: any = props.create();
      other.push(element(make(step * 10)), element(make(step * 10 + 1)));
      const entries: Entry[] = elements(other);
      container.merge(other);
      const kept: Entry[] = entries.filter((entry: Entry) => !admit(entry));
      assert.deepEqual(
        elements(other).sort(compare),
        kept.sort(compare),
      );
    },
    clear: () => {
      if (random.integer(0, 9) !== 0) return;
      container.clear();
      model.length = 0;
    },
  };
  const remove = (pred: (entry: Entry) => boolean): void => {
    for (let i: number = model.length - 1; i >= 0; --i)
      if (pred(model[i])) model.splice(i, 1);
  };
  const remove_one = (target: Entry): void => {
    const index: number = model.findIndex(
      (entry: Entry) =>
        entry[0] === target[0] && (!props.map || entry[1] === target[1]),
    );
    model.splice(index, 1);
  };

  const names: string[] = Object.keys(operations);
  for (let step: number = 0; step < props.steps; ++step) {
    const name: string =
      step < props.steps / 2 && random.integer(0, 1) === 0
        ? ["insert", "insert_hint", "insert_range"][random.integer(0, 2)]
        : names[random.integer(0, names.length - 1)];
    operations[name](step);
    verify(`step ${step}: ${name}`);
  }

  function verify(label: string): void {
    assert.equal(container.size(), model.length, label);
    assert.equal(container.empty(), model.length === 0, label);
    const stored: Entry[] = elements(container);
    const expected: Entry[] = model.map(normalize);
    if (props.ordered) {
      assert.deepEqual(stored, expected, label);
      const backward: Entry[] = [];
      for (let it = container.rbegin(); !it.equals(container.rend()); it = it.next())
        backward.push(read(it));
      assert.deepEqual(backward, [...expected].reverse(), label);
    } else {
      assert.deepEqual(
        [...stored].sort(compare),
        [...expected].sort(compare),
        label,
      );
      for (let key: number = 0; key < domain; ++key) {
        const indexes: number[] = stored
          .map((entry: Entry, index: number) => (entry[0] === key ? index : -1))
          .filter((index: number) => index !== -1);
        if (indexes.length !== 0)
          assert.equal(
            indexes[indexes.length - 1] - indexes[0] + 1,
            indexes.length,
            `${label}: key ${key} is not adjacent`,
          );
      }
      assert.ok(container.load_factor() <= container.max_load_factor(), label);
    }
    for (let key: number = -1; key <= domain; ++key) {
      const count: number = model.filter(
        (entry: Entry) => entry[0] === key,
      ).length;
      assert.equal(container.count(key), count, `${label}: count(${key})`);
      assert.equal(container.has(key), count !== 0, label);
      const found: any = container.find(key);
      if (count === 0) assert.ok(found.equals(container.end()), label);
      else assert.equal(read(found)[0], key, label);
      if (props.ordered) {
        assert.ok(
          container.lower_bound(key).equals(position(lower(key))),
          label,
        );
        assert.ok(
          container.upper_bound(key).equals(position(upper(key))),
          label,
        );
        const range: Pair<any, any> = container.equal_range(key);
        assert.ok(range.first.equals(position(lower(key))), label);
        assert.ok(range.second.equals(position(upper(key))), label);
      }
    }
  }
}

type Entry = [key: number, value: number];

function compare(x: Entry, y: Entry): number {
  return x[0] - y[0] || x[1] - y[1];
}
