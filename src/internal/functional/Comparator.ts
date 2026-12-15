//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Function testing whether its first argument precedes its second.
 */
export type Comparator<X, Y = X> = (x: X, y: Y) => boolean;
