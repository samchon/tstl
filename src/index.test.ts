import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "vitest";

import std, * as entry from "./index";

void test("reaches every public module export from the named and default exports", async () => {
  const { default: _, ...named } = entry;
  const reachable = {
    named: collect(named),
    default: collect(std),
  };

  const omissions: string[] = [];
  for (const file of sources(__dirname)) {
    const exports: Record<string, unknown> = await import(file);
    for (const [key, value] of Object.entries(exports)) {
      if (key === "default") continue;
      else if (
        typeof value !== "function" &&
        (typeof value !== "object" || value === null)
      )
        continue;
      const name: string = `${path.relative(__dirname, file)}#${key}`;
      if (!reachable.named.has(value)) omissions.push(`${name} (named)`);
      if (!reachable.default.has(value)) omissions.push(`${name} (default)`);
    }
  }
  assert.deepEqual(omissions, []);
});

/** Every function and object reachable from `root` through object keys. */
function collect(root: object): Set<unknown> {
  const found: Set<unknown> = new Set();
  const visit = (value: unknown): void => {
    if (
      typeof value !== "function" &&
      (typeof value !== "object" || value === null)
    )
      return;
    else if (found.has(value)) return;
    found.add(value);
    if (typeof value === "object")
      for (const key of Object.keys(value))
        visit((value as Record<string, unknown>)[key]);
  };
  visit(root);
  return found;
}

/** Public source files under `directory`, without suites and internals. */
function sources(directory: string): string[] {
  const output: string[] = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const location: string = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "internal") output.push(...sources(location));
    } else if (entry.name.endsWith(".ts") && !entry.name.endsWith(".test.ts"))
      output.push(location);
  }
  return output;
}
