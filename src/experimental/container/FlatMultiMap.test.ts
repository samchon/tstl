import { test } from "vitest";

import { exercise_associative_container } from "../../internal/test/exercise_associative_container";
import { FlatMultiMap } from "./FlatMultiMap";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new FlatMultiMap<number, number>(),
      map: true,
      unique: false,
      ordered: true,
      seed,
      steps: 400,
    });
});
