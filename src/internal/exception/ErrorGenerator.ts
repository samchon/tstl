//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { OutOfRange } from "../../exception/OutOfRange";

/**
 * Factories of the exceptions that containers and iterators throw.
 */
export namespace ErrorGenerator {
  /* ---------------------------------------------------------
        COMMON
    --------------------------------------------------------- */
  /**
   * Get the qualified class name of `instance` for an error message.
   *
   * @param instance Object whose class to name.
   * @returns The constructor name, prefixed by the `__MODULE` value of the
   * constructor when present, and then by `std.`.
   */
  export function get_class_name(instance: Instance): string {
    let ret: string = instance.constructor.name;
    if (instance.constructor.__MODULE)
      ret = `${instance.constructor.__MODULE}.${ret}`;

    return `std.${ret}`;
  }

  /* ---------------------------------------------------------
        CONTAINERS
    --------------------------------------------------------- */
  /**
   * Create the exception for removing an element from an empty container.
   *
   * @param instance Container that is empty.
   * @param method Name of the failing method.
   */
  export function empty(instance: Instance, method: string): OutOfRange {
    return new OutOfRange(
      `Error on ${get_class_name(instance)}.${method}(): it's empty container.`,
    );
  }

  /**
   * Create the exception for a negative index.
   *
   * @param instance Container that received the index.
   * @param method Name of the failing method.
   * @param index The negative index.
   */
  export function negative_index(
    instance: Instance,
    method: string,
    index: number,
  ): OutOfRange {
    return new OutOfRange(
      `Error on ${get_class_name(
        instance,
      )}.${method}(): parametric index is negative -> (index = ${index}).`,
    );
  }

  /**
   * Create the exception for an index not less than the size.
   *
   * @param instance Container that received the index.
   * @param method Name of the failing method.
   * @param index The excessive index.
   * @param size Size of the container.
   */
  export function excessive_index(
    instance: Instance,
    method: string,
    index: number,
    size: number,
  ): OutOfRange {
    return new OutOfRange(
      `Error on ${get_class_name(
        instance,
      )}.${method}(): parametric index is equal or greater than size -> (index = ${index}, size: ${size}).`,
    );
  }

  /**
   * Create the exception for an iterator of another container.
   *
   * @param instance Container that received the iterator.
   * @param method Name of the failing method.
   */
  export function not_my_iterator(
    instance: Instance,
    method: string,
  ): InvalidArgument {
    return new InvalidArgument(
      `Error on ${get_class_name(
        instance,
      )}.${method}(): parametric iterator is not this container's own.`,
    );
  }

  /**
   * Create the exception for an erased iterator.
   *
   * @param instance Container that received the iterator.
   * @param method Name of the failing method.
   */
  export function erased_iterator(
    instance: Instance,
    method: string,
  ): InvalidArgument {
    return new InvalidArgument(
      `Error on ${get_class_name(
        instance,
      )}.${method}(): parametric iterator, it already has been erased.`,
    );
  }

  /**
   * Create the exception for an iterator before the first element.
   *
   * @param instance Container that received the iterator.
   * @param method Name of the failing method.
   * @param index The negative index that the iterator designates.
   */
  export function negative_iterator(
    instance: Instance,
    method: string,
    index: number,
  ): OutOfRange {
    return new OutOfRange(
      `Error on ${get_class_name(
        instance,
      )}.${method}(): parametric iterator is directing negative position -> (index = ${index}).`,
    );
  }

  /**
   * Create the exception for a boundary iterator where an element is needed.
   *
   * @param instance Container of the iterator.
   * @param method Name of the method that returns the iterator, such as
   * `"before_begin"`. Defaults to `"end"`.
   */
  export function iterator_end_value(
    instance: Instance,
    method: string = "end",
  ): OutOfRange {
    const className: string = get_class_name(instance);
    return new OutOfRange(
      `Error on ${className}.Iterator.value: cannot access to the ${className}.${method}().value.`,
    );
  }

  /**
   * Create the exception for a key that the container does not hold.
   *
   * @param instance Container that was searched.
   * @param method Name of the failing method.
   * @param key Key that was not found.
   */
  export function key_nout_found<Key>(
    instance: Instance,
    method: string,
    key: Key,
  ): OutOfRange {
    return new OutOfRange(
      `Error on ${get_class_name(
        instance,
      )}.${method}(): unable to find the matched key -> ${stringify(key)}`,
    );
  }
}

/**
 * Get the string form of a value for an error message.
 *
 * @param value Value to convert.
 * @returns `String(value)`, or the `Object.prototype.toString()` tag of an
 * object whose conversion throws, such as one without a prototype.
 */
function stringify(value: unknown): string {
  try {
    return String(value);
  } catch {
    return Object.prototype.toString.call(value);
  }
}

/**
 * Object whose constructor names its class in error messages.
 */
interface Instance {
  /**
   * Constructor of the object.
   */
  constructor: {
    /**
     * Class name.
     */
    name: string;
    /**
     * Namespace of the class below `std`, such as `experimental`.
     */
    __MODULE?: string;
  };
}
