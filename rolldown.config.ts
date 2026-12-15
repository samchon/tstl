import type { RolldownOptions } from "rolldown";

// `ttsc` has already type-checked and linted the source, and it emits the
// CommonJS build and the declarations. Rolldown strips the types itself and
// bundles the ES module entry the manifest exports as `./lib/index.mjs`.
const config: RolldownOptions = {
  input: { index: "./src/index.ts" },
  output: {
    dir: "./lib",
    format: "esm",
    sourcemap: true,
    entryFileNames: "[name].mjs",
  },
  transform: { target: "es2020" },
};

export default config;
