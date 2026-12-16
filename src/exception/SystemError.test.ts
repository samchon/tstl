import assert from "node:assert/strict";
import { test } from "vitest";

import { TestCategory } from "../internal/test/TestCategory";
import { ErrorCode } from "./ErrorCode";
import { SystemError } from "./SystemError";

void test("builds its code from a value and category, or takes one", () => {
  const category: TestCategory = new TestCategory("os");
  const built: SystemError = new SystemError(9, category, "denied");
  assert.equal(built.code().value(), 9);
  assert.equal(built.code().category(), category);
  assert.equal(built.what(), "denied");
  assert.equal(new SystemError(9, category).message, "");

  const code: ErrorCode = new ErrorCode(3, category);
  const taken: SystemError = new SystemError(code);
  assert.equal(taken.code(), code);
  assert.equal(taken.message, "");
  const described: SystemError = new SystemError(code, "busy");
  assert.deepEqual([described.code(), described.what()], [code, "busy"]);
});

void test("stores a non-string message as given", () => {
  const code: ErrorCode = new ErrorCode(3, new TestCategory("os"));
  // AN UNTYPED CALLER CAN PASS A MESSAGE OF ANOTHER TYPE
  const message = (value: unknown): string => value as string;
  for (const value of [null, 123]) {
    const error: SystemError = new SystemError(code, message(value));
    assert.equal(error.message, value);
    assert.equal(error.what(), value);
    assert.equal(String(error), `SystemError: ${value}`);
  }
  const built: SystemError = new SystemError(3, code.category(), message(0));
  assert.equal(built.message, 0);
});

void test("serializes its code with the exception fields", () => {
  const error: SystemError = new SystemError(9, new TestCategory("os"), "x");
  assert.deepEqual(error.toJSON(), {
    name: "SystemError",
    message: "x",
    stack: error.stack,
    code: { cateogory: "os", value: 9, message: "code 9" },
  });
});
