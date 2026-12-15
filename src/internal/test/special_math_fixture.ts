import fs from "node:fs";
import path from "node:path";

/**
 * Rows of the Boost.Math reference fixture for one special math function.
 *
 * `special_math/main.cpp` generated `special_math/data.json` with Boost.Math
 * and printed every argument and result to six significant digits. A row
 * therefore holds the exact result of arguments up to half a unit in the
 * sixth digit away from the printed ones: suites compare against it with
 * {@link special_math_fixture.TOLERANCE} and pin precision with closed forms
 * and identities instead.
 *
 * @param name Name of the function, such as `"cyl_bessel_j"`.
 * @returns The arguments and the expected result of each row.
 */
export function special_math_fixture(
  name: string,
): Array<{ args: number[]; expected: number }> {
  const rows: Array<Array<string | number>> = JSON.parse(
    fs.readFileSync(path.join(__dirname, "special_math", "data.json"), "utf8"),
  );
  return rows
    .filter((row) => row[0] === name)
    .map((row) => ({
      args: row.slice(1, -1) as number[],
      expected: row[row.length - 1] as number,
    }));
}

export namespace special_math_fixture {
  /**
   * Tolerance against {@link special_math_fixture}: a relative error of
   * `1e-3`, or an absolute one of `1e-6` near the zeros, covers the rounding
   * of the printed arguments.
   */
  export const TOLERANCE = {
    relative: 1e-3,
    absolute: 1e-6,
  } as const;
}
