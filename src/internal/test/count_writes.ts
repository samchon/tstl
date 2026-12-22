/**
 * Observe the element writes to an array.
 *
 * @param values Array to observe.
 * @returns A proxy of the array, and the indexes written through it in order.
 */
export function count_writes<T>(values: T[]): {
  proxy: T[];
  writes: number[];
} {
  const writes: number[] = [];
  const proxy: T[] = new Proxy(values, {
    set: (target: T[], key: string | symbol, value: unknown): boolean => {
      writes.push(Number(key));
      return Reflect.set(target, key, value);
    },
  });
  return { proxy, writes };
}
