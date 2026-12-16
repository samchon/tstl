import { IForwardIterator } from "../../iterator/IForwardIterator";

/**
 * Forward iterator over the integers from its index, whose `value` throws at
 * one index.
 *
 * Suites use it as an input range that fails partway through a read.
 */
export class ThrowingIterator implements IForwardIterator<
  number,
  ThrowingIterator
> {
  private readonly index_: number;
  private readonly throw_at_: number;

  public constructor(index: number, throw_at: number) {
    this.index_ = index;
    this.throw_at_ = throw_at;
  }

  public get value(): number {
    if (this.index_ === this.throw_at_) throw new Error("read");
    return this.index_;
  }

  public next(): ThrowingIterator {
    return new ThrowingIterator(this.index_ + 1, this.throw_at_);
  }

  public equals(obj: ThrowingIterator): boolean {
    return this.index_ === obj.index_;
  }
}
