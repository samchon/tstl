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
   * Orders the members by {@link less}. It compares the `first` members only
   * when {@link equal_to} returns `false` for them, and otherwise the `second`
   * members, also when an `equals()` returns another falsy value such as `0`.
   * C++ compares the `second` members when the `first` members are
   * equivalent, which differs for `first` members that are equivalent but not
   * equal.
   *
   * @param pair Pair to compare.
   */
  public less<U1 extends First, U2 extends Second>(
    pair: Pair<U1, U2>,
  ): boolean {
    // AN UNTYPED NON-BOOLEAN RESULT COUNTS AS EQUAL
    // lint-disable-next-line typescript/no-unnecessary-boolean-literal-compare
    if (equal_to(this.first, pair.first) === false)
      return less(this.first, pair.first);
    else return less(this.second, pair.second);
  }

  /**
   * Compute the hash of both members.
   */
  public hashCode(): number {
    return hash(this.first, this.second);
  }
}
