//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Function testing a relation between two values.
 */
export type BinaryPredicator<X, Y = X> = (x: X, y: Y) => boolean;
