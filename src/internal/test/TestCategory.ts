import { ErrorCategory } from "../../exception/ErrorCategory";

/**
 * Error category for tests, naming each value `"code <value>"`.
 */
export class TestCategory extends ErrorCategory {
  public constructor(private readonly name_: string = "test") {
    super();
  }

  public name(): string {
    return this.name_;
  }

  public message(val: number): string {
    return `code ${val}`;
  }
}
