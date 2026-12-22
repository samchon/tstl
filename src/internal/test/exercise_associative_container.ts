import assert from "node:assert/strict";

import { IPair } from "../../utility/IPair";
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
 * insertion order unless a hint places one, and answer `lower_bound`,
 * `upper_bound` and `equal_range` as the model does. Hashed containers must
 * hold the same elements, each in one bucket, and respect their maximum load
 * factor. Where iterators are stable, each step also checks that the iterators
 * taken at the insertion of the elements still designate them.
 *
 * @param props.create Creates an empty container of the kind under test.
 * @param props.map Whether the container stores key-value entries.
 * @param props.unique Whether the container rejects equal keys.
 * @param props.ordered Whether the container keeps keys sorted.
 * @param props.stable Whether an iterator stays with its element until its
 * erasure, as it does in every container of nodes. The hashed ones must.
 */
export function exercise_associative_container(
  props: Options &
    (
      | { map: true; create: () => MapSubject }
      | { map: false; create: () => SetSubject }
    ),
): void {
  if (props.map)
    exercise(props, {
      create: props.create,
      element: (entry: Entry) => new Pair(entry[0], entry[1]),
      read: (value: IPair<number, number>) => [value.first, value.second],
      insert: (container: MapSubject, entry: Entry) =>
        container.emplace(entry[0], entry[1]),
      insert_hint: (
        container: MapSubject,
        hint: Cursor<IPair<number, number>>,
        entry: Entry,
      ) => container.emplace_hint(hint, entry[0], entry[1]),
    });
  else
    exercise(props, {
      create: props.create,
      element: (entry: Entry) => entry[0],
      read: (value: number) => [value, value],
      insert: (container: SetSubject, entry: Entry) =>
        container.insert(entry[0]),
      insert_hint: (
        container: SetSubject,
        hint: Cursor<number>,
        entry: Entry,
      ) => container.insert(hint, entry[0]),
    });
}

interface Options {
  map: boolean;
  unique: boolean;
  ordered: boolean;
  stable: boolean;
  seed: number;
  steps: number;
}

/** The members of an iterator the exercise reads. */
interface Cursor<Element> {
  readonly value: Element;
  next(): Cursor<Element>;
  equals(obj: Cursor<Element>): boolean;
  source(): object;
}

/** The members of a reverse iterator the exercise reads. */
interface ReverseCursor<Element> {
  readonly value: Element;
  next(): ReverseCursor<Element>;
  equals(obj: ReverseCursor<Element>): boolean;
}

/** The members every set and map shares, by their element type. */
interface Subject<Element> {
  size(): number;
  empty(): boolean;
  begin(): Cursor<Element>;
  end(): Cursor<Element>;
  rbegin(): ReverseCursor<Element>;
  rend(): ReverseCursor<Element>;
  push(...items: Element[]): number;
  insert(
    first: NativeArrayIterator<Element>,
    last: NativeArrayIterator<Element>,
  ): void;
  erase(key: number): number;
  erase(it: Cursor<Element>): Cursor<Element>;
  erase(first: Cursor<Element>, last: Cursor<Element>): Cursor<Element>;
  swap(obj: Subject<Element>): void;
  merge(source: Subject<Element>): void;
  clear(): void;
  count(key: number): number;
  has(key: number): boolean;
  find(key: number): Cursor<Element>;
}

interface SetSubject extends Subject<number> {
  insert(key: number): Inserted<number>;
  insert(hint: Cursor<number>, key: number): Cursor<number>;
  insert(
    first: NativeArrayIterator<number>,
    last: NativeArrayIterator<number>,
  ): void;
}

interface MapSubject extends Subject<IPair<number, number>> {
  emplace(key: number, value: number): Inserted<IPair<number, number>>;
  emplace_hint(
    hint: Cursor<IPair<number, number>>,
    key: number,
    value: number,
  ): Cursor<IPair<number, number>>;
}

/** The members of a tree or flat container. */
interface Ordered<Element> {
  lower_bound(key: number): Cursor<Element>;
  upper_bound(key: number): Cursor<Element>;
  equal_range(key: number): Pair<Cursor<Element>, Cursor<Element>>;
}

/** The members of a hashed container. */
interface Hashed {
  load_factor(): number;
  max_load_factor(): number;
  bucket_count(): number;
  bucket_size(index: number): number;
  rehash(n: number): void;
  reserve(n: number): void;
}

/** A unique container reports whether it inserted; a multi container cannot refuse. */
type Inserted<Element> = Cursor<Element> | Pair<Cursor<Element>, boolean>;

/** How the exercise builds, reads and inserts the elements of one kind. */
interface Kit<Element, Container extends Subject<Element>> {
  create(): Container;
  element(entry: Entry): Element;
  read(value: Element): Entry;
  insert(container: Container, entry: Entry): Inserted<Element>;
  insert_hint(
    container: Container,
    hint: Cursor<Element>,
    entry: Entry,
  ): Cursor<Element>;
}

function exercise<Element, Container extends Subject<Element>>(
  props: Options,
  kit: Kit<Element, Container>,
): void {
  const random: SeededRandom = new SeededRandom(props.seed);
  let container: Container = kit.create();
  const model: Entry[] = [];
  const domain: number = 24;

  // The iterator of each entry of the model, where iterators are stable.
  const cursors: Map<Entry, Cursor<Element>> = new Map();

  assert.equal(is_ordered<Element>(container), props.ordered);
  assert.equal(is_hashed(container), !props.ordered);
  assert.ok(props.ordered || props.stable);

  const read = (it: Cursor<Element> | ReverseCursor<Element>): Entry =>
    kit.read(it.value);
  const make = (value: number): Entry => [
    random.integer(0, domain - 1),
    props.map ? value : -1,
  ];
  const normalize = (entry: Entry): Entry =>
    props.map ? entry : [entry[0], entry[0]];
  const collect = (source: Subject<Element>): Array<Cursor<Element>> => {
    const output: Array<Cursor<Element>> = [];
    for (
      let it: Cursor<Element> = source.begin();
      !it.equals(source.end());
      it = it.next()
    )
      output.push(it);
    return output;
  };
  const elements = (source: Subject<Element>): Entry[] =>
    collect(source).map(read);
  const position = (index: number): Cursor<Element> => {
    let it: Cursor<Element> = container.begin();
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

  // The index closest to a hint that keeps the keys sorted.
  const place = (key: number, hint: number): number =>
    Math.min(Math.max(hint, lower(key)), upper(key));

  // Record an insertion in the model, reporting whether it took place.
  const admit = (entry: Entry, hint: number = model.length): boolean => {
    if (props.unique && has(entry[0])) return false;
    if (props.ordered) model.splice(place(entry[0], hint), 0, entry);
    else model.push(entry);
    return true;
  };
  const check_inserted = (
    it: Cursor<Element>,
    entry: Entry,
    admitted: boolean,
  ): void => {
    if (admitted) {
      assert.deepEqual(read(it), normalize(entry));
      if (props.stable) cursors.set(entry, it);
    } else assert.equal(read(it)[0], entry[0]);
  };

  const operations: Record<string, (step: number) => void> = {
    insert: (step: number) => {
      const entry: Entry = make(step);
      const ret: Inserted<Element> = kit.insert(container, entry);
      const admitted: boolean = admit(entry);
      assert.equal(ret instanceof Pair, props.unique);
      if (ret instanceof Pair) {
        assert.equal(ret.second, admitted);
        check_inserted(ret.first, entry, admitted);
      } else check_inserted(ret, entry, admitted);
    },
    insert_hint: (step: number) => {
      const entry: Entry = make(step);
      const hint: number = random.integer(0, container.size());
      const index: number = props.unique
        ? lower(entry[0])
        : place(entry[0], hint);
      const it: Cursor<Element> = kit.insert_hint(
        container,
        position(hint),
        entry,
      );
      check_inserted(it, entry, admit(entry, hint));
      if (props.ordered) assert.ok(it.equals(position(index)));
    },
    insert_range: (step: number) => {
      const entries: Entry[] = [];
      for (let i: number = random.integer(0, 4); i > 0; --i)
        entries.push(make(step * 10 + i));
      const items: Element[] = entries.map(kit.element);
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
      const it: Cursor<Element> = position(index);
      const next: Cursor<Element> = container.erase(it);
      if (props.ordered) assert.ok(next.equals(position(index)));
      remove_at(index, it);
    },
    erase_range: () => {
      const first: number = random.integer(0, model.length);
      const last: number = random.integer(
        first,
        Math.min(model.length, first + 5),
      );
      const targets: Array<Cursor<Element>> = collect(container).slice(
        first,
        last,
      );
      const it: Cursor<Element> = container.erase(
        position(first),
        position(last),
      );
      assert.ok(it.equals(position(first)));
      for (const target of targets) remove_at(first, target);
    },
    swap: (step: number) => {
      const other: Container = kit.create();
      const entry: Entry = make(step);
      other.push(kit.element(entry));
      const moved: Cursor<Element> = other.begin();
      container.swap(other);
      assert.deepEqual(elements(container), [normalize(entry)]);
      assert.equal(container.begin().source(), container);
      assert.ok(container.find(entry[0]).equals(container.begin()));
      if (props.stable) assert.ok(moved.equals(container.begin()));

      // GO ON WITH THE CONTAINER THAT TOOK THE ELEMENTS
      container = other;
    },
    merge: (step: number) => {
      const other: Container = kit.create();
      other.push(
        kit.element(make(step * 10)),
        kit.element(make(step * 10 + 1)),
      );
      const moved: Array<Cursor<Element>> = collect(other);
      const entries: Entry[] = moved.map(read);
      container.merge(other);
      const kept: Entry[] = entries.filter((entry: Entry, i: number) => {
        const admitted: boolean = admit(entry);
        if (admitted && props.stable) cursors.set(entry, moved[i]);
        return !admitted;
      });
      assert.deepEqual(elements(other).sort(compare), kept.sort(compare));
    },
    clear: () => {
      if (random.integer(0, 9) !== 0) return;
      container.clear();
      model.length = 0;
    },
  };
  if (is_hashed(container)) {
    const hashed = (): Hashed => {
      assert.ok(is_hashed(container));
      return container;
    };
    operations.reserve = () => {
      const count: number = random.integer(0, 200);
      hashed().reserve(count);
      assert.ok(hashed().bucket_count() * hashed().max_load_factor() >= count);
    };
    operations.rehash = () => {
      hashed().rehash(random.integer(0, 200));
    };
  }
  const remove = (pred: (entry: Entry) => boolean): void => {
    for (let i: number = model.length - 1; i >= 0; --i)
      if (pred(model[i])) model.splice(i, 1);
  };
  // Only an ordered container keeps its elements at the indices of the model.
  const remove_at = (index: number, it: Cursor<Element>): void => {
    model.splice(
      props.ordered
        ? index
        : model.findIndex((entry: Entry) => cursors.get(entry)?.equals(it)),
      1,
    );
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

  // Check the iterators of the earlier steps, and note those of new elements.
  function track(label: string): void {
    const stored: Array<Cursor<Element>> = collect(container);
    for (const it of stored) assert.equal(it.source(), container, label);
    if (!props.stable) return;

    if (props.ordered) {
      model.forEach((entry: Entry, i: number) => {
        const known: Cursor<Element> = cursors.get(entry) ?? stored[i];
        assert.ok(known.equals(stored[i]), label);
        cursors.set(entry, known);
      });
      return;
    }

    // TAKE THE KNOWN ITERATORS OUT, SO THE REST BELONGS TO THE NEW ELEMENTS
    const take = (
      key: number,
      pred: (it: Cursor<Element>) => boolean,
    ): Cursor<Element> => {
      const index: number = stored.findIndex(
        (it) => read(it)[0] === key && pred(it),
      );
      assert.notEqual(index, -1, `${label}: iterator of ${key}`);
      return stored.splice(index, 1)[0];
    };
    for (const entry of model) {
      const known: Cursor<Element> | undefined = cursors.get(entry);
      if (known !== undefined) take(entry[0], (it) => known.equals(it));
    }
    for (const entry of model)
      if (!cursors.has(entry))
        cursors.set(
          entry,
          take(entry[0], (it) => read(it)[1] === normalize(entry)[1]),
        );
  }

  function verify(label: string): void {
    track(label);
    const ordered: Ordered<Element> | null = is_ordered<Element>(container)
      ? container
      : null;
    assert.equal(container.size(), model.length, label);
    assert.equal(container.empty(), model.length === 0, label);
    const stored: Entry[] = elements(container);
    const expected: Entry[] = model.map(normalize);
    if (ordered !== null) {
      assert.deepEqual(stored, expected, label);
      const backward: Entry[] = [];
      for (
        let it: ReverseCursor<Element> = container.rbegin();
        !it.equals(container.rend());
        it = it.next()
      )
        backward.push(read(it));
      assert.deepEqual(backward, [...expected].reverse(), label);
    } else
      assert.deepEqual(
        [...stored].sort(compare),
        [...expected].sort(compare),
        label,
      );
    if (is_hashed(container)) {
      assert.ok(container.load_factor() <= container.max_load_factor(), label);
      let count: number = 0;
      for (let i: number = 0; i < container.bucket_count(); ++i)
        count += container.bucket_size(i);
      assert.equal(count, model.length, label);
    }
    for (let key: number = -1; key <= domain; ++key) {
      const count: number = model.filter(
        (entry: Entry) => entry[0] === key,
      ).length;
      assert.equal(container.count(key), count, `${label}: count(${key})`);
      assert.equal(container.has(key), count !== 0, label);
      const found: Cursor<Element> = container.find(key);
      if (count === 0) assert.ok(found.equals(container.end()), label);
      else assert.equal(read(found)[0], key, label);
      if (ordered !== null) {
        assert.ok(ordered.lower_bound(key).equals(position(lower(key))), label);
        assert.ok(ordered.upper_bound(key).equals(position(upper(key))), label);
        const range: Pair<
          Cursor<Element>,
          Cursor<Element>
        > = ordered.equal_range(key);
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

function is_ordered<Element>(container: object): container is Ordered<Element> {
  return "lower_bound" in container;
}

function is_hashed(container: object): container is Hashed {
  return "load_factor" in container;
}
