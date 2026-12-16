import assert from "node:assert/strict";

import { ILinearContainer } from "../../base/container/ILinearContainer";
import { IDeque } from "../container/partial/IDeque";
import { NativeArrayIterator } from "../iterator/disposable/NativeArrayIterator";
import { SeededRandom } from "./SeededRandom";

/**
 * Drive a linear container through seeded random mutations, comparing it with
 * an array model after every step.
 *
 * The first half of the run favors growth and the second half favors
 * shrinking, so the container crosses its storage thresholds both ways. Each
 * step checks the returned position, the size, both traversal directions and
 * the stored values. A container with `push_front` also takes `push_front` and
 * `pop_front`.
 *
 * @param props.container Empty container to exercise.
 * @param props.sample Draws one value to store.
 * @param props.fill Value that `resize` appends.
 */
export function exercise_linear_container<
  T,
  SourceT extends ILinearContainer<T, SourceT, IteratorT, ReverseT>,
  IteratorT extends ILinearContainer.Iterator<T, SourceT, IteratorT, ReverseT>,
  ReverseT extends ILinearContainer.ReverseIterator<
    T,
    SourceT,
    IteratorT,
    ReverseT
  >,
>(props: {
  container: SourceT;
  sample: (random: SeededRandom) => T;
  fill: T;
  seed: number;
  steps: number;
}): void {
  const random: SeededRandom = new SeededRandom(props.seed);
  const container: SourceT = props.container;
  const model: T[] = [];

  const position = (index: number): IteratorT => {
    let it: IteratorT = container.begin();
    for (let i: number = 0; i < index; ++i) it = it.next();
    return it;
  };
  const values = (count: number): T[] => {
    const output: T[] = [];
    for (let i: number = 0; i < count; ++i) output.push(props.sample(random));
    return output;
  };
  const range = (
    items: T[],
  ): [NativeArrayIterator<T>, NativeArrayIterator<T>] => [
    new NativeArrayIterator(items, 0),
    new NativeArrayIterator(items, items.length),
  ];
  const expect_position = (it: IteratorT, index: number): void => {
    assert.ok(it.equals(position(index)), `position ${index}`);
  };

  const grow: Record<string, () => void> = {
    push_back: () => {
      const value: T = props.sample(random);
      container.push_back(value);
      model.push(value);
    },
    push: () => {
      const items: T[] = values(random.integer(0, 4));
      assert.equal(container.push(...items), model.length + items.length);
      model.push(...items);
    },
    insert: () => {
      const index: number = random.integer(0, model.length);
      const value: T = props.sample(random);
      const it: IteratorT = container.insert(position(index), value);
      model.splice(index, 0, value);
      expect_position(it, index);
      assert.equal(it.value, value);
    },
    insert_repeated: () => {
      const index: number = random.integer(0, model.length);
      const count: number = random.integer(0, 5);
      const value: T = props.sample(random);
      const it: IteratorT = container.insert(position(index), count, value);
      model.splice(index, 0, ...new Array<T>(count).fill(value));
      expect_position(it, index);
    },
    insert_range: () => {
      const index: number = random.integer(0, model.length);
      const items: T[] = values(random.integer(0, 6));
      const [first, last] = range(items);
      const it: IteratorT = container.insert(position(index), first, last);
      model.splice(index, 0, ...items);
      expect_position(it, index);
    },
    resize_up: () => {
      const size: number = model.length + random.integer(0, 6);
      container.resize(size);
      while (model.length < size) model.push(props.fill);
    },
  };
  const shrink: Record<string, () => void> = {
    pop_back: () => {
      if (model.length === 0) return;
      container.pop_back();
      model.pop();
    },
    erase: () => {
      if (model.length === 0) return;
      const index: number = random.integer(0, model.length - 1);
      const it: IteratorT = container.erase(position(index));
      model.splice(index, 1);
      expect_position(it, index);
    },
    erase_range: () => {
      const first: number = random.integer(0, model.length);
      const last: number = random.integer(
        first,
        Math.min(model.length, first + 8),
      );
      const it: IteratorT = container.erase(position(first), position(last));
      model.splice(first, last - first);
      expect_position(it, first);
    },
    resize_down: () => {
      const size: number = random.integer(0, model.length);
      container.resize(size);
      model.length = size;
    },
  };
  const keep: Record<string, () => void> = {
    write_front: () => {
      if (model.length === 0) return;
      const value: T = props.sample(random);
      container.front(value);
      model[0] = value;
    },
    write_back: () => {
      if (model.length === 0) return;
      const value: T = props.sample(random);
      container.back(value);
      model[model.length - 1] = value;
    },
    assign_range: () => {
      if (random.integer(0, 9) !== 0) return;
      const items: T[] = values(random.integer(0, 12));
      const [first, last] = range(items);
      container.assign(first, last);
      model.splice(0, model.length, ...items);
    },
    assign_repeated: () => {
      if (random.integer(0, 9) !== 0) return;
      const count: number = random.integer(0, 12);
      const value: T = props.sample(random);
      container.assign(count, value);
      model.splice(0, model.length, ...new Array<T>(count).fill(value));
    },
    clear: () => {
      if (random.integer(0, 19) !== 0) return;
      container.clear();
      model.length = 0;
    },
  };
  if (is_deque<T>(container)) {
    const deque: IDeque<T> = container;
    grow.push_front = () => {
      const value: T = props.sample(random);
      deque.push_front(value);
      model.unshift(value);
    };
    shrink.pop_front = () => {
      if (model.length === 0) return;
      deque.pop_front();
      model.shift();
    };
  }

  for (let step: number = 0; step < props.steps; ++step) {
    const growing: boolean = step < props.steps / 2;
    const favored: Record<string, () => void> = growing ? grow : shrink;
    const other: Record<string, () => void> = growing ? shrink : grow;
    const roll: number = random.next();
    const pool: Array<[string, () => void]> = Object.entries(
      roll < 0.2 ? keep : roll < 0.75 ? favored : other,
    );
    const [name, operate] = pool[random.integer(0, pool.length - 1)];
    operate();
    verify(container, model, `step ${step}: ${name}`);
  }
}

function is_deque<T>(container: object): container is IDeque<T> {
  return "push_front" in container;
}

function verify<
  T,
  SourceT extends ILinearContainer<T, SourceT, IteratorT, ReverseT>,
  IteratorT extends ILinearContainer.Iterator<T, SourceT, IteratorT, ReverseT>,
  ReverseT extends ILinearContainer.ReverseIterator<
    T,
    SourceT,
    IteratorT,
    ReverseT
  >,
>(container: SourceT, model: T[], label: string): void {
  assert.equal(container.size(), model.length, label);
  assert.equal(container.empty(), model.length === 0, label);
  assert.deepEqual([...container], model, label);
  // SPREAD, AS Vector.resize() LEAVES HOLES THAT READ AS undefined
  assert.deepEqual([...container.toJSON()], model, label);

  const forward: T[] = [];
  for (
    let it = container.begin();
    !it.equals(container.end());
    it = it.next()
  ) {
    assert.equal(it.source(), container);
    forward.push(it.value);
  }
  assert.deepEqual(forward, model, label);

  const backward: T[] = [];
  for (
    let it = container.rbegin();
    !it.equals(container.rend());
    it = it.next()
  )
    backward.push(it.value);
  assert.deepEqual(backward, [...model].reverse(), label);
  assert.ok(container.rbegin().base().equals(container.end()));

  if (model.length !== 0) {
    assert.equal(container.front(), model[0]);
    assert.equal(container.back(), model[model.length - 1]);
  }
}
