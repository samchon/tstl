//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IComparable } from "../functional/IComparable";
import { equal_to } from "../functional/equal_to";
import { hash } from "../functional/hash";
import { less } from "../functional/less";
import { IPair } from "./IPair";

/**
 * Pair of two values of independent types.
 *
 * Port of C++ `std::pair`.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class Pair<First, Second>
  implements IPair<First, Second>, IComparable<Pair<First, Second>>
{
  /**
   * @inheritDoc
   */
  public first: First;

  /**
   * @inheritDoc
   */
  public second: Second;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create a pair from two values.
   *
   * @param first First value.
   * @param second Second value.
   */
  public constructor(first: First, second: Second) {
    this.first = first;
    this.second = second;
  }

  /* ---------------------------------------------------------
        COMPARISON
    --------------------------------------------------------- */
  /**
   * Test whether both members equal those of `pair`, by {@link equal_to}.
   *
   * @param pair Pair to compare.
   */
  public equals<U1 extends First, U2 extends Second>(
    pair: Pair<U1, U2>,
  ): boolean {
    return (
      equal_to(this.first, pair.first) && equal_to(this.second, pair.second)
    );
  }

  /**
   * Test whether this pair precedes `pair` in lexicographic order.
   *
   * Orders the members by {@link less}, and compares the `second` members
   * only when the `first` members are equal by {@link equal_to}. C++ compares
   * them when the `first` members are equivalent, which differs for `first`
   * members that are equivalent but not equal.
   *
   * @param pair Pair to compare.
   */
  public less<U1 extends First, U2 extends Second>(
    pair: Pair<U1, U2>,
  ): boolean {
    if (!equal_to(this.first, pair.first)) return less(this.first, pair.first);
    else return less(this.second, pair.second);
  }

  /**
   * Compute the hash of both members.
   */
  public hashCode(): number {
    return hash(this.first, this.second);
  }
}
