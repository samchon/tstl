import { expectTypeOf, test } from "vitest";

import { Deque } from "../../container/Deque";
import { IRandomAccessContainer } from "./IRandomAccessContainer";

void test("extracts the element type of arrays and random access containers", () => {
  expectTypeOf<IRandomAccessContainer.ValueType<string[]>>().toEqualTypeOf<string>();
  expectTypeOf<IRandomAccessContainer.ValueType<Deque<number>>>().toEqualTypeOf<number>();
});
