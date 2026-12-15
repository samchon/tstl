import { test } from "vitest";

import { exercise_associative_container } from "../../internal/test/exercise_associative_container";
import { FlatMap } from "./FlatMap";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new FlatMap<number, number>(),
      map: true,
      unique: true,
      ordered: true,
      seed,
      steps: 400,
    });
});
