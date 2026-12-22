//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

/**
 * Largest array that a container passes to a method as call arguments.
 *
 * Engines limit the call arguments by the stack, JavaScriptCore at 65,536 and
 * V8 at about 120,000 on its default stack, so a smaller count also leaves room
 * for the stack the caller already uses.
 */
export const MAX_CALL_ARGUMENTS: number = 32_768;
