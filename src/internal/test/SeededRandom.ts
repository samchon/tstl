/**
 * Deterministic pseudo-random source for model-based unit suites.
 *
 * Implements mulberry32, so a seed always replays the same sequence and a
 * failing case reproduces from its seed alone.
 *
 * @see https://gist.github.com/tommyettinger/46a874533244883189143505d203312c
 */
export class SeededRandom {
  private state_: number;

  public constructor(seed: number) {
    this.state_ = seed >>> 0;
  }

  /**
   * Draw a number in `[0, 1)`.
   */
  public next(): number {
    this.state_ = (this.state_ + 0x6d2b79f5) >>> 0;
    let t: number = this.state_;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /**
   * Draw an integer in the closed range `[minimum, maximum]`.
   */
  public integer(minimum: number, maximum: number): number {
    return minimum + Math.floor(this.next() * (maximum - minimum + 1));
  }

  /**
   * Draw `count` integers in the closed range `[minimum, maximum]`.
   */
  public integers(count: number, minimum: number, maximum: number): number[] {
    const output: number[] = [];
    for (let i: number = 0; i < count; ++i)
      output.push(this.integer(minimum, maximum));
    return output;
  }
}
