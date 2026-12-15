import { test } from "vitest";

import { exercise_associative_container } from "../internal/test/exercise_associative_container";
import { HashSet } from "./HashSet";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new HashSet<number>(),
      map: false,
      unique: true,
      ordered: false,
      seed,
      steps: 400,
    });
});
