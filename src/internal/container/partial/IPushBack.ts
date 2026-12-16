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
   */
  export type ValueType<Range extends IPushBack<any>> =
    Range extends IPushBack<infer T> ? T : unknown;

  /**
   * Element type that the `push_back` of `Range` accepts.
   *
   * @deprecated The name says iterator, but the type is the element type. Use
   * {@link IPushBack.ValueType} instead.
   */
  export type IteratorType<Range extends IPushBack<any>> = ValueType<Range>;
}
