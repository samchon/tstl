import { expectTypeOf, test } from "vitest";

import { Deque } from "../../container/Deque";
import { IRandomAccessContainer } from "./IRandomAccessContainer";

void test("resolves ValueType to the element type, which was unknown", () => {
  expectTypeOf<
    IRandomAccessContainer.ValueType<string[]>
  >().toEqualTypeOf<string>();
  expectTypeOf<
    IRandomAccessContainer.ValueType<Deque<number>>
  >().toEqualTypeOf<number>();
});
