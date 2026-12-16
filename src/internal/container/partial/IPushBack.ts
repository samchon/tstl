//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Sequence that can append an element at its back.
 */
export interface IPushBack<T> {
  /**
   * Append an element at the back.
   *
   * @param val Element to append.
   */
  push_back(val: T): void;
}
/**
 * Type functions of `IPushBack`.
 */
export namespace IPushBack {
  /**
   * The type `Range` itself.
   *
   * Its constraint already makes `Range` an `IPushBack`.
   */
  export type ContainerType<Range extends IPushBack<any>> =
    Range extends IPushBack<any> ? Range : unknown;

  /**
   * Element type that the `push_back` of `Range` accepts.
   *
   * The name says iterator, but the type is the element type.
   */
  export type IteratorType<Range extends IPushBack<any>> =
    Range extends IPushBack<infer Iterator> ? Iterator : unknown;
}
