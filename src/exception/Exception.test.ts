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

void test("names each exception after its class and reports its message", () => {
  const classes: Array<new (message: string) => Exception> = [
    Exception,
    LogicError,
    DomainError,
    InvalidArgument,
    LengthError,
    OutOfRange,
    RuntimeError,
    OverflowError,
    RangeError,
    UnderflowError,
  ];
  for (const Class of classes) {
    const error: Exception = new Class("message");
    assert.equal(error.name, Class.name);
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
