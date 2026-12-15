//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../../iterator/IForwardIterator";

export class NativeArrayIterator<
  T,
> implements Readonly<IForwardIterator<T, NativeArrayIterator<T>>> {
  private data_: Array<T>;
  private index_: number;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  public constructor(data: Array<T>, index: number) {
    this.data_ = data;
    this.index_ = index;
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  public index(): number {
    return this.index_;
  }

  public get value(): T {
    return this.data_[this.index_];
  }

  /* ---------------------------------------------------------
        MOVERS
    --------------------------------------------------------- */
  public next(): NativeArrayIterator<T> {
    ++this.index_;
    return this;
  }

  /* ---------------------------------------------------------
        COMPARES
    --------------------------------------------------------- */
  public equals(obj: NativeArrayIterator<T>): boolean {
    return this.data_ === obj.data_ && this.index_ === obj.index_;
  }
}
