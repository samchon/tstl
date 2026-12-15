import assert from "node:assert/strict";
import { test } from "vitest";

import { DomainError } from "./DomainError";
import { Exception } from "./Exception";
import { InvalidArgument } from "./InvalidArgument";
import { LengthError } from "./LengthError";
import { LogicError } from "./LogicError";
import { OutOfRange } from "./OutOfRange";
import { OverflowError } from "./OverflowError";
import { RangeError } from "./RangeError";
import { RuntimeError } from "./RuntimeError";
import { UnderflowError } from "./UnderflowError";

void test("names each exception after its class, under its C++ parent", () => {
  const hierarchy: Array<
    [new (message: string) => Exception, new (message: string) => Error]
  > = [
    [Exception, Error],
    [LogicError, Exception],
    [DomainError, LogicError],
    [InvalidArgument, LogicError],
    [LengthError, LogicError],
    [OutOfRange, LogicError],
    [RuntimeError, Exception],
    [OverflowError, RuntimeError],
    [RangeError, RuntimeError],
    [UnderflowError, RuntimeError],
  ];
  for (const [Class, Parent] of hierarchy) {
    const error: Exception = new Class("message");
    assert.equal(error.name, Class.name);
    assert.equal(Object.getPrototypeOf(Class.prototype), Parent.prototype);
    assert.equal(error.what(), "message");
  }
});

void test("serializes its name, message and stack", () => {
  const error: OutOfRange = new OutOfRange("index");
  assert.deepEqual(error.toJSON(), {
    name: "OutOfRange",
    message: "index",
    stack: error.stack,
  });
  assert.match(String(error.stack), /^OutOfRange: index/);
});
