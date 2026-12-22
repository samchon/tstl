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
 * `pop_front`, and one with `reserve` also takes `reserve` and `shrink_to_fit`.
 * Where iterators are stable, each step also checks that the iterators taken at
 * the insertion of the elements still designate them.
 *
 * @param props.create Creates an empty container of the kind under test.
 * @param props.stable Whether an iterator stays with its element until its
 * erasure, as it does in a list.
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
  create: () => SourceT;
  stable: boolean;
  sample: (random: SeededRandom) => T;
  fill: T;
  seed: number;
  steps: number;
}): void {
  const random: SeededRandom = new SeededRandom(props.seed);
  let container: SourceT = props.create();
  const model: T[] = [];
  const iterators: IteratorT[] = [];

  const position = (index: number): IteratorT => {
    let it: IteratorT = container.begin();
    for (let i: number = 0; i < index; ++i) it = it.next();
    return it;
  };
  const collect = (source: SourceT): IteratorT[] => {
    const output: IteratorT[] = [];
    for (let it = source.begin(); !it.equals(source.end()); it = it.next())
      output.push(it);
    return output;
  };

  // Repeat in the model what the container has just done.
  const replace = (index: number, count: number, items: T[]): void => {
    model.splice(index, count, ...items);
    if (props.stable)
      iterators.splice(
        index,
        count,
        ...collect(container).slice(index, index + items.length),
      );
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
      replace(model.length, 0, [value]);
    },
    push: () => {
      const items: T[] = values(random.integer(0, 4));
      assert.equal(container.push(...items), model.length + items.length);
      replace(model.length, 0, items);
    },
    insert: () => {
      const index: number = random.integer(0, model.length);
      const value: T = props.sample(random);
      const it: IteratorT = container.insert(position(index), value);
      replace(index, 0, [value]);
      expect_position(it, index);
      assert.equal(it.value, value);
    },
    insert_repeated: () => {
      const index: number = random.integer(0, model.length);
      const count: number = random.integer(0, 5);
      const value: T = props.sample(random);
      const it: IteratorT = container.insert(position(index), count, value);
      replace(index, 0, new Array<T>(count).fill(value));
      expect_position(it, index);
    },
    insert_range: () => {
      const index: number = random.integer(0, model.length);
      const items: T[] = values(random.integer(0, 6));
      const [first, last] = range(items);
      const it: IteratorT = container.insert(position(index), first, last);
      replace(index, 0, items);
      expect_position(it, index);
    },
    resize_up: () => {
      const count: number = random.integer(0, 6);
      container.resize(model.length + count);
      replace(model.length, 0, new Array<T>(count).fill(props.fill));
    },
  };
  const shrink: Record<string, () => void> = {
    pop_back: () => {
      if (model.length === 0) return;
      container.pop_back();
      replace(model.length - 1, 1, []);
    },
    erase: () => {
      if (model.length === 0) return;
      const index: number = random.integer(0, model.length - 1);
      const it: IteratorT = container.erase(position(index));
      replace(index, 1, []);
      expect_position(it, index);
    },
    erase_range: () => {
      const first: number = random.integer(0, model.length);
      const last: number = random.integer(
        first,
        Math.min(model.length, first + 8),
      );
      const it: IteratorT = container.erase(position(first), position(last));
      replace(first, last - first, []);
      expect_position(it, first);
    },
    resize_down: () => {
      const size: number = random.integer(0, model.length);
      container.resize(size);
      replace(size, model.length - size, []);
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
      replace(0, model.length, items);
    },
    assign_repeated: () => {
      if (random.integer(0, 9) !== 0) return;
      const count: number = random.integer(0, 12);
      const value: T = props.sample(random);
      container.assign(count, value);
      replace(0, model.length, new Array<T>(count).fill(value));
    },
    clear: () => {
      if (random.integer(0, 19) !== 0) return;
      container.clear();
      replace(0, model.length, []);
    },
    swap: () => {
      const other: SourceT = props.create();
      const items: T[] = values(random.integer(0, 12));
      other.push(...items);
      const moved: IteratorT[] = props.stable ? collect(other) : [];
      container.swap(other);
      verify(container, items, moved, "swap");

      // GO ON WITH THE CONTAINER THAT TOOK THE ELEMENTS
      container = other;
    },
  };
  if (is_deque<T>(container)) {
    const deque = (): IDeque<T> => {
      assert.ok(is_deque<T>(container));
      return container;
    };
    grow.push_front = () => {
      const value: T = props.sample(random);
      deque().push_front(value);
      replace(0, 0, [value]);
    };
    shrink.pop_front = () => {
      if (model.length === 0) return;
      deque().pop_front();
      replace(0, 1, []);
    };
  }
  if (is_reservable(container)) {
    const reservable = (): IReservable => {
      assert.ok(is_reservable(container));
      return container;
    };
    keep.reserve = () => {
      const capacity: number = model.length + random.integer(1, 100);
      reservable().reserve(capacity);
      assert.equal(reservable().capacity(), capacity);
    };
    keep.shrink_to_fit = () => {
      reservable().shrink_to_fit();
      assert.equal(reservable().capacity(), model.length);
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
    verify(container, model, iterators, `step ${step}: ${name}`);
  }
}

function is_deque<T>(container: object): container is IDeque<T> {
  return "push_front" in container;
}

/** The members of a container whose capacity can be set. */
interface IReservable {
  capacity(): number;
  reserve(n: number): void;
  shrink_to_fit(): void;
}

function is_reservable(container: object): container is IReservable {
  return "shrink_to_fit" in container;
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
>(
  container: SourceT,
  model: T[],
  iterators: IteratorT[],
  label: string,
): void {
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
    if (iterators.length !== 0)
      assert.ok(it.equals(iterators[forward.length]), label);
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
