import assert from "node:assert/strict";

import { IForwardIterator } from "../../iterator/IForwardIterator";

/**
 * Iterator over an array that offers no more than a forward iterator.
 *
 * An algorithm that reads, writes or steps past the end, or that compares
 * iterators of two arrays, fails an assertion.
 */
export class ForwardProbe<T> implements IForwardIterator<T, ForwardProbe<T>> {
  /**
   * @param items Array to iterate over.
   * @param position Index of the element that the iterator points to.
   */
  public constructor(
    protected readonly items_: T[],
    public readonly position: number,
  ) {}

  public get value(): T {
    this._Require_element();
    return this.items_[this.position];
  }

  public set value(val: T) {
    this._Require_element();
    this.items_[this.position] = val;
  }

  public next(): ForwardProbe<T> {
    this._Require_element();
    return new ForwardProbe(this.items_, this.position + 1);
  }

  public equals(obj: ForwardProbe<T>): boolean {
    assert.equal(this.items_, obj.items_, "iterators of two ranges");
    return this.position === obj.position;
  }

  protected _Require_element(): void {
    assert.ok(this.position < this.items_.length, "past the end");
  }
}
