//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================
/**
 * Object exposing a value through its `value` property.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IPointer<T> {
  /**
   * Referenced value.
   */
  value: T;
}

/**
 * Type helpers for {@link IPointer}.
 */
export namespace IPointer {
  /**
   * Value type of a pointer type.
   */
  export type ValueType<Pointer extends IPointer<any>> =
    Pointer extends IPointer<infer T> ? T : unknown;
}
