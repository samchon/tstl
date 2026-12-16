//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

/**
 * Registry of the multi containers whose elements with equivalent keys can be
 * apart in traversal order.
 *
 * A hash multiset or hash multimap appends a plain insertion and places a
 * hinted one at the hint, so erasing a key must erase more than the run that
 * `find()` starts.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export namespace ScatteredEquivalents {
  /**
   * Register a container.
   *
   * @param container Container to register.
   */
  export function register(container: object): void {
    CONTAINERS.add(container);
  }

  /**
   * Test whether a container was registered.
   *
   * @param container Container to test.
   */
  export function has(container: object): boolean {
    return CONTAINERS.has(container);
  }
}

/**
 * Registered containers.
 */
const CONTAINERS: WeakSet<object> = new WeakSet();
