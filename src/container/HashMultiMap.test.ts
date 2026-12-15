import { test } from "vitest";

import { exercise_associative_container } from "../internal/test/exercise_associative_container";
import { HashMultiMap } from "./HashMultiMap";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new HashMultiMap<number, number>(),
      map: true,
      unique: false,
      ordered: false,
      seed,
      steps: 400,
    });
});
