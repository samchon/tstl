//================================================================

/**
 * Namespace of every public declaration, exported as the package default.
 *
 * @packageDocumentation
 * @module std
 */
//================================================================
import * as base from "./base/module";
import * as experimental from "./experimental/module";
import * as ranges from "./ranges/module";

export { base, experimental, ranges };

export * from "./algorithm/index";
export * from "./container/index";
export * from "./exception/index";
export * from "./functional/index";
export * from "./iterator/index";
export * from "./numeric/index";
export * from "./thread/index";
export * from "./utility/index";
