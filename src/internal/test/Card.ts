import { IComparable } from "../../functional/IComparable";

/**
 * Card that ranks by its number alone.
 *
 * Two cards of one rank and different suits are equivalent under `less()` but
 * unequal under `equals()`, so suites can tell equivalence from equality.
 */
export class Card implements Pick<IComparable<Card>, "equals" | "less"> {
  public readonly rank: number;
  public readonly suit: string;

  public constructor(rank: number, suit: string) {
    this.rank = rank;
    this.suit = suit;
  }

  public equals(obj: Card): boolean {
    return this.rank === obj.rank && this.suit === obj.suit;
  }

  public less(obj: Card): boolean {
    return this.rank < obj.rank;
  }
}
