import { Deque } from "../src/container/Deque";
import { Vector } from "../src/container/Vector";
import { sort } from "../src/ranges/algorithm/sort";

/** Report the milliseconds each container takes to sort random integers. */
export async function sorts(): Promise<string> {
  let report: string =
    "## Sorts \n" +
    " N | Array | Vector | Deque \n" +
    "---|-------|--------|-------\n";
  for (const n of [1_000, 10_000, 100_000]) {
    const items: number[] = [];
    for (let i: number = 0; i < n; ++i)
      items.push(Math.floor(Math.random() * n) + 1);
    const vector: Vector<number> = new Vector(items);
    const deque: Deque<number> = new Deque(items);

    const times: number[] = [
      measure(() => items.sort((x, y) => x - y)),
      measure(() => sort(vector)),
      measure(() => sort(deque)),
    ];
    report += [n, ...times].map(format).join(" | ") + "\n";
  }
  return report;
}

function measure(procedure: () => void): number {
  const started: number = Date.now();
  procedure();
  return Date.now() - started;
}

function format(value: number): string {
  return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
}
