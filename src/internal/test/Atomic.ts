import { IComparable } from "../../functional/IComparable";

/**
 * Number wrapper that compares and hashes through `IComparable`.
 *
 * Distinct instances holding the same number are equal, so suites can tell
 * value comparison apart from reference comparison.
 */
export class Atomic implements IComparable<Atomic> {
  public readonly value: number;

  public constructor(value: number) {
    this.value = value;
  }

  public equals(obj: Atomic): boolean {
    return this.value === obj.value;
  }

  public less(obj: Atomic): boolean {
    return this.value < obj.value;
  }

  public hashCode(): number {
    return this.value;
  }
}
