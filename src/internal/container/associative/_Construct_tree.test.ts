import assert from "node:assert/strict";
import { test } from "vitest";

import { TreeMap } from "../../../container/TreeMap";
import { TreeMultiMap } from "../../../container/TreeMultiMap";
import { TreeMultiSet } from "../../../container/TreeMultiSet";
import { TreeSet } from "../../../container/TreeSet";
import { FlatMap } from "../../../experimental/container/FlatMap";
import { FlatMultiMap } from "../../../experimental/container/FlatMultiMap";
import { FlatMultiSet } from "../../../experimental/container/FlatMultiSet";
import { FlatSet } from "../../../experimental/container/FlatSet";
import { greater } from "../../../functional/greater";
import { less } from "../../../functional/less";
import { IPair } from "../../../utility/IPair";
import { Pair } from "../../../utility/Pair";
import { Comparator } from "../../functional/Comparator";
import { NativeArrayIterator } from "../../iterator/disposable/NativeArrayIterator";

void test("orders by less unless given a comparator", () => {
  for_each_kind(
    <Element, Container extends Ordered<Element>>(
      kind: Kind<Element, Container>,
    ): void => {
      const plain: Container = kind.create();
      assert.equal(plain.key_comp(), less);
      plain.push(...[2, 3, 1].map(kind.element));
      assert.deepEqual(keys(kind, plain), [1, 2, 3], kind.name);

      const reversed: Container = kind.compared(greater);
      assert.equal(reversed.key_comp(), greater);
      reversed.push(...[2, 3, 1].map(kind.element));
      assert.deepEqual(keys(kind, reversed), [3, 2, 1], kind.name);
      assert.equal(
        reversed.value_comp()(kind.element(3), kind.element(2)),
        true,
      );
      assert.equal(
        reversed.value_comp()(kind.element(2), kind.element(3)),
        false,
      );
    },
  );
});

void test("takes an undefined comparator as omitted", () => {
  for_each_kind(
    <Element, Container extends Ordered<Element>>(
      kind: Kind<Element, Container>,
    ): void => {
      const items: Element[] = [2, 3, 1].map(kind.element);

      const empty: Container = kind.compared(undefined);
      assert.equal(empty.key_comp(), less);
      empty.push(...items);
      assert.deepEqual(keys(kind, empty), [1, 2, 3], kind.name);

      const from_array: Container = kind.from_array(items, undefined);
      assert.equal(from_array.key_comp(), less);
      assert.deepEqual(keys(kind, from_array), [1, 2, 3], kind.name);
    },
  );
});

void test("constructs from an array, a range or another container", () => {
  for_each_kind(
    <Element, Container extends Ordered<Element>>(
      kind: Kind<Element, Container>,
    ): void => {
      const items: Element[] = [2, 1, 2].map(kind.element);
      const expected: number[] = kind.unique ? [2, 1] : [2, 2, 1];

      const from_array: Container = kind.from_array(items, greater);
      assert.deepEqual(keys(kind, from_array), expected, kind.name);

      const from_range: Container = kind.from_range(
        new NativeArrayIterator(items, 0),
        new NativeArrayIterator(items, items.length),
        greater,
      );
      assert.deepEqual(keys(kind, from_range), expected, kind.name);
      assert.equal(from_range.key_comp(), greater);

      const copy: Container = kind.copy(from_array);
      assert.deepEqual(keys(kind, copy), expected, kind.name);
      assert.equal(copy.key_comp(), greater);
      copy.clear();
      assert.equal(from_array.size(), expected.length);
    },
  );
});

/**
 * Run a case on each tree and flat container, which share the comparator
 * constructors. Each constructor form passes its arguments by position, so an
 * explicit `undefined` reaches the constructor as given.
 */
function for_each_kind(
  body: <Element, Container extends Ordered<Element>>(
    kind: Kind<Element, Container>,
  ) => void,
): void {
  body<IPair<number, number>, TreeMap<number, number>>({
    ...MAP,
    name: "TreeMap",
    unique: true,
    create: () => new TreeMap<number, number>(),
    compared: (comp?: Comparator<number>) =>
      new TreeMap<number, number>(comp),
    from_array: (items: IPair<number, number>[], comp?: Comparator<number>) =>
      new TreeMap<number, number>(items, comp),
    from_range: (
      first: NativeArrayIterator<IPair<number, number>>,
      last: NativeArrayIterator<IPair<number, number>>,
      comp?: Comparator<number>,
    ) => new TreeMap<number, number>(first, last, comp),
    copy: (source: TreeMap<number, number>) =>
      new TreeMap<number, number>(source),
  });
  body<IPair<number, number>, TreeMultiMap<number, number>>({
    ...MAP,
    name: "TreeMultiMap",
    unique: false,
    create: () => new TreeMultiMap<number, number>(),
    compared: (comp?: Comparator<number>) =>
      new TreeMultiMap<number, number>(comp),
    from_array: (items: IPair<number, number>[], comp?: Comparator<number>) =>
      new TreeMultiMap<number, number>(items, comp),
    from_range: (
      first: NativeArrayIterator<IPair<number, number>>,
      last: NativeArrayIterator<IPair<number, number>>,
      comp?: Comparator<number>,
    ) => new TreeMultiMap<number, number>(first, last, comp),
    copy: (source: TreeMultiMap<number, number>) =>
      new TreeMultiMap<number, number>(source),
  });
  body<number, TreeSet<number>>({
    ...SET,
    name: "TreeSet",
    unique: true,
    create: () => new TreeSet<number>(),
    compared: (comp?: Comparator<number>) => new TreeSet<number>(comp),
    from_array: (items: number[], comp?: Comparator<number>) =>
      new TreeSet<number>(items, comp),
    from_range: (
      first: NativeArrayIterator<number>,
      last: NativeArrayIterator<number>,
      comp?: Comparator<number>,
    ) => new TreeSet<number>(first, last, comp),
    copy: (source: TreeSet<number>) => new TreeSet<number>(source),
  });
  body<number, TreeMultiSet<number>>({
    ...SET,
    name: "TreeMultiSet",
    unique: false,
    create: () => new TreeMultiSet<number>(),
    compared: (comp?: Comparator<number>) => new TreeMultiSet<number>(comp),
    from_array: (items: number[], comp?: Comparator<number>) =>
      new TreeMultiSet<number>(items, comp),
    from_range: (
      first: NativeArrayIterator<number>,
      last: NativeArrayIterator<number>,
      comp?: Comparator<number>,
    ) => new TreeMultiSet<number>(first, last, comp),
    copy: (source: TreeMultiSet<number>) => new TreeMultiSet<number>(source),
  });
  body<IPair<number, number>, FlatMap<number, number>>({
    ...MAP,
    name: "FlatMap",
    unique: true,
    create: () => new FlatMap<number, number>(),
    compared: (comp?: Comparator<number>) =>
      new FlatMap<number, number>(comp),
    from_array: (items: IPair<number, number>[], comp?: Comparator<number>) =>
      new FlatMap<number, number>(items, comp),
    from_range: (
      first: NativeArrayIterator<IPair<number, number>>,
      last: NativeArrayIterator<IPair<number, number>>,
      comp?: Comparator<number>,
    ) => new FlatMap<number, number>(first, last, comp),
    copy: (source: FlatMap<number, number>) =>
      new FlatMap<number, number>(source),
  });
  body<IPair<number, number>, FlatMultiMap<number, number>>({
    ...MAP,
    name: "FlatMultiMap",
    unique: false,
    create: () => new FlatMultiMap<number, number>(),
    compared: (comp?: Comparator<number>) =>
      new FlatMultiMap<number, number>(comp),
    from_array: (items: IPair<number, number>[], comp?: Comparator<number>) =>
      new FlatMultiMap<number, number>(items, comp),
    from_range: (
      first: NativeArrayIterator<IPair<number, number>>,
      last: NativeArrayIterator<IPair<number, number>>,
      comp?: Comparator<number>,
    ) => new FlatMultiMap<number, number>(first, last, comp),
    copy: (source: FlatMultiMap<number, number>) =>
      new FlatMultiMap<number, number>(source),
  });
  body<number, FlatSet<number>>({
    ...SET,
    name: "FlatSet",
    unique: true,
    create: () => new FlatSet<number>(),
    compared: (comp?: Comparator<number>) => new FlatSet<number>(comp),
    from_array: (items: number[], comp?: Comparator<number>) =>
      new FlatSet<number>(items, comp),
    from_range: (
      first: NativeArrayIterator<number>,
      last: NativeArrayIterator<number>,
      comp?: Comparator<number>,
    ) => new FlatSet<number>(first, last, comp),
    copy: (source: FlatSet<number>) => new FlatSet<number>(source),
  });
  body<number, FlatMultiSet<number>>({
    ...SET,
    name: "FlatMultiSet",
    unique: false,
    create: () => new FlatMultiSet<number>(),
    compared: (comp?: Comparator<number>) => new FlatMultiSet<number>(comp),
    from_array: (items: number[], comp?: Comparator<number>) =>
      new FlatMultiSet<number>(items, comp),
    from_range: (
      first: NativeArrayIterator<number>,
      last: NativeArrayIterator<number>,
      comp?: Comparator<number>,
    ) => new FlatMultiSet<number>(first, last, comp),
    copy: (source: FlatMultiSet<number>) => new FlatMultiSet<number>(source),
  });
}

/** A map stores the negated key as each value. */
const MAP: Pick<Kind<IPair<number, number>, never>, "element" | "key"> = {
  element: (key: number) => new Pair(key, -key),
  key: (value: IPair<number, number>) => value.first,
};
const SET: Pick<Kind<number, never>, "element" | "key"> = {
  element: (key: number) => key,
  key: (value: number) => value,
};

function keys<Element, Container extends Ordered<Element>>(
  kind: Kind<Element, Container>,
  container: Container,
): number[] {
  const output: number[] = [];
  for (
    let it: Cursor<Element> = container.begin();
    !it.equals(container.end());
    it = it.next()
  )
    output.push(kind.key(it.value));
  return output;
}

/** The members of an iterator the cases read. */
interface Cursor<Element> {
  readonly value: Element;
  next(): Cursor<Element>;
  equals(obj: Cursor<Element>): boolean;
}

/** The members of a tree or flat container the cases call. */
interface Ordered<Element> {
  key_comp(): Comparator<number>;
  value_comp(): Comparator<Element>;
  push(...items: Element[]): number;
  size(): number;
  clear(): void;
  begin(): Cursor<Element>;
  end(): Cursor<Element>;
}

/** How the cases construct and read one kind of tree or flat container. */
interface Kind<Element, Container extends Ordered<Element>> {
  name: string;
  unique: boolean;
  element(key: number): Element;
  key(value: Element): number;
  create(): Container;
  compared(comp?: Comparator<number>): Container;
  from_array(items: Element[], comp?: Comparator<number>): Container;
  from_range(
    first: NativeArrayIterator<Element>,
    last: NativeArrayIterator<Element>,
    comp?: Comparator<number>,
  ): Container;
  copy(source: Container): Container;
}
