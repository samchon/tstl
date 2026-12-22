import assert from "node:assert/strict";

import { IBidirectionalIterator } from "../../iterator/IBidirectionalIterator";
import { ForwardProbe } from "./ForwardProbe";

/**
 * Iterator over an array that offers no more than a bidirectional iterator.
 *
 * Fails an assertion as {@link ForwardProbe} does, and when it steps before the
 * begin.
 */
export class BidirectionalProbe<T>
  extends ForwardProbe<T>
  implements IBidirectionalIterator<T, BidirectionalProbe<T>>
{
  public next(): BidirectionalProbe<T> {
    this._Require_element();
    return new BidirectionalProbe(this.items_, this.position + 1);
  }

  public prev(): BidirectionalProbe<T> {
    assert.ok(this.position > 0, "before the begin");
    return new BidirectionalProbe(this.items_, this.position - 1);
  }
}
