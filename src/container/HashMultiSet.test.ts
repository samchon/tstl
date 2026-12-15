import { test } from "vitest";

import { exercise_associative_container } from "../internal/test/exercise_associative_container";
import { HashMultiSet } from "./HashMultiSet";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new HashMultiSet<number>(),
      map: false,
      unique: false,
      ordered: false,
      seed,
      steps: 400,
    });
});
