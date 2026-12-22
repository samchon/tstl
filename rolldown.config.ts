import ttsc from "@ttsc/unplugin/rolldown";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin, RolldownOptions } from "rolldown";
import { globSync } from "tinyglobby";

// TypeScript reads `lib/index.d.ts` as the declaration of a CommonJS module,
// whose default import is `module.exports`. The ES module entry has its own
// declaration, the source of `src/index.ts` with the file extension that ES
// module resolution requires. It re-exports the CommonJS declarations, so both
// formats share every type. An `import *` of them would add a `default` member
// that the ES module does not have, so it imports them by `require`.
const declaration: Plugin = {
  name: "esm-declaration",
  generateBundle() {
    this.emitFile({
      type: "asset",
      fileName: "index.d.mts",
      source: readFileSync("./src/index.ts", "utf8")
        .replace(
          `import * as std from "./module"`,
          `import std = require("./module.js")`,
        )
        .replace(`export * from "./module"`, `export * from "./module.js"`),
    });
  },
};

// `ttsc` type-checks and lints the source, and emits the CommonJS build and
// the declarations. Rolldown feeds the same TypeScript sources through
// `@ttsc/unplugin`, which applies the project's ttsc setup on the way in.
// `preserveModules` keeps the 1:1 module layout, so every `lib/<path>.js`
// gets a genuine ES module twin at `lib/<path>.mjs`: named exports intact,
// no facade chunks and no CommonJS transcoding. The output keeps the
// ESNext syntax of the source, since every ES module consumer, a bundler or
// a Node.js release with `import`, already understands it; the CommonJS
// build stays at the ES2015 target for older runtimes. Suites and their
// fixtures stay out, and everything outside `src/` is an external module.
const config: RolldownOptions = {
  input: globSync("./src/**/*.ts", {
    ignore: ["./src/**/*.test.ts", "./src/internal/test/**"],
  }),
  external: (id: string) => !id.startsWith(".") && !path.isAbsolute(id),
  output: {
    dir: "./lib",
    format: "esm",
    sourcemap: true,
    entryFileNames: "[name].mjs",
    preserveModules: true,
    preserveModulesRoot: "src",
  },
  plugins: [ttsc(), declaration],
};

export default config;
