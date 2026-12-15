import { expectTypeOf, test } from "vitest";

import { Deque } from "../../container/Deque";
import { Vector } from "../../container/Vector";
import { IRandomAccessContainer } from "./IRandomAccessContainer";

void test("extracts the element type of arrays and random access containers", () => {
  expectTypeOf<IRandomAccessContainer.ValueType<string[]>>().toEqualTypeOf<string>();
  expectTypeOf<IRandomAccessContainer.ValueType<Deque<number>>>().toEqualTypeOf<number>();
  expectTypeOf<IRandomAccessContainer.IteratorType<string[]>>().toEqualTypeOf<
    Vector.Iterator<string>
  >();
  expectTypeOf<IRandomAccessContainer.IteratorType<Deque<number>>>().toEqualTypeOf<
    Deque.Iterator<number>
  >();
});
