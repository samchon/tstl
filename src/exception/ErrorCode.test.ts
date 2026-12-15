import assert from "node:assert/strict";
import { test } from "vitest";

import { TestCategory } from "../internal/test/TestCategory";
import { ErrorCode } from "./ErrorCode";
import { ErrorCondition } from "./ErrorCondition";

void test("holds a value and category, and reads true only when nonzero", () => {
  const category: TestCategory = new TestCategory("io");
  const code: ErrorCode = new ErrorCode(4, category);
  assert.equal(code.to_bool(), true);
  assert.equal(code.message(), "code 4");
  assert.deepEqual(code.toJSON(), {
    cateogory: "io",
    value: 4,
    message: "code 4",
  });

  const other: TestCategory = new TestCategory();
  code.assign(7, other);
  assert.equal(code.category(), other);
  assert.equal(code.value(), 7);
  code.clear();
  assert.equal(code.value(), 0);
  assert.equal(code.to_bool(), false);
  assert.equal(code.category(), other);
});

void test("maps to the default condition of its category", () => {
  const category: TestCategory = new TestCategory();
  const condition: ErrorCondition = new ErrorCode(
    3,
    category,
  ).default_error_condition();
  assert.equal(condition.category(), category);
  assert.equal(condition.value(), 3);
});

void test("starts cleared without a category", () => {
  for (const instance of [new ErrorCode(), new ErrorCondition()]) {
    assert.equal(instance.value(), 0);
    assert.equal(instance.to_bool(), false);
    assert.equal(instance.category(), null);
    assert.deepEqual(instance.toJSON(), {});
  }
});
