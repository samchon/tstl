import { registerHooks } from "node:module";

// TypeDoc 0.28 reads the sources through the JavaScript API of TypeScript 6,
// which TypeScript 7 no longer ships. Preloaded by `pnpm api`, this hook
// resolves TypeDoc's "typescript" to the typescript-typedoc alias; the package
// build and type check keep TypeScript 7.
registerHooks({
  resolve(specifier, context, nextResolve) {
    return specifier === "typescript"
      ? nextResolve("typescript-typedoc", {
          ...context,
          parentURL: import.meta.url,
        })
      : nextResolve(specifier, context);
  },
});
