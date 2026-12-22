import { test } from "vitest";

import { exercise_associative_container } from "../internal/test/exercise_associative_container";
import { HashMap } from "./HashMap";

void test("matches an array model through random edits", () => {
  for (const seed of [1, 2])
    exercise_associative_container({
      create: () => new HashMap<number, number>(),
      map: true,
      unique: true,
      ordered: false,
      stable: true,
      seed,
      steps: 400,
    });
});
