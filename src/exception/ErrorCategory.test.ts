import assert from "node:assert/strict";
import { test, vi } from "vitest";

import { TestCategory } from "../internal/test/TestCategory";
import { ErrorCode } from "./ErrorCode";
import { ErrorCondition } from "./ErrorCondition";

void test("maps a value to a condition of the same category and value", () => {
  const category: TestCategory = new TestCategory();
  const condition: ErrorCondition = category.default_error_condition(5);
  assert.equal(condition.category(), category);
  assert.equal(condition.value(), 5);
  assert.equal(condition.message(), "code 5");
});

void test("matches a code value to a condition by category and value", () => {
  const category: TestCategory = new TestCategory();
  const condition: ErrorCondition = new ErrorCondition(2, category);
  assert.equal(category.equivalent(2, condition), true);
  assert.equal(category.equivalent(3, condition), false);
  assert.equal(
    category.equivalent(2, new ErrorCondition(2, new TestCategory())),
    false,
  );
});

void test("matches a code to a condition value by category and value", () => {
  const category: TestCategory = new TestCategory();
  const code: ErrorCode = new ErrorCode(2, category);
  assert.equal(category.equivalent(code, 2), true);
  assert.equal(category.equivalent(code, 3), false);
  assert.equal(new TestCategory().equivalent(code, 2), false);
});

void test("matches a condition of another copy of the package", async () => {
  // A PROCESS THAT LOADS BOTH ESM AND COMMONJS BUILDS HOLDS TWO COPIES
  vi.resetModules();
  const copy: { ErrorCondition: typeof ErrorCondition } =
    await import("./ErrorCondition");
  assert.notEqual(copy.ErrorCondition, ErrorCondition);

  const category: TestCategory = new TestCategory();
  const condition: ErrorCondition = new copy.ErrorCondition(2, category);
  assert.equal(category.equivalent(2, condition), true);
  assert.equal(category.equivalent(3, condition), false);
});
