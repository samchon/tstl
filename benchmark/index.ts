import fs from "node:fs";
import path from "node:path";

import { exceptions } from "./exceptions";
import { ranges } from "./ranges";
import { sorts } from "./sorts";

const FEATURES: Record<string, () => Promise<string>> = {
  exceptions,
  ranges,
  sorts,
};
const OUTPUT: string = path.join(__dirname, "..", "assets", "benchmarks");

/** Run one feature and archive its report with the time and memory used. */
async function benchmark(
  feature: string,
  run: () => Promise<string>,
): Promise<void> {
  const started: number = Date.now();
  const content: string = await run();
  const elapsed: number = Date.now() - started;

  let report: string = `> ## Performance\n>  - Elapsed time: ${elapsed} ms\n`;
  for (const [key, amount] of Object.entries(process.memoryUsage()))
    report += `>  - ${key}: ${amount / 10 ** 6} MB\n`;
  await fs.promises.writeFile(
    path.join(OUTPUT, `${feature}.md`),
    `${report}\n\n${content}`,
    "utf8",
  );
}

/** Run the feature named by the first argument, or every feature. */
async function main(): Promise<void> {
  await fs.promises.mkdir(OUTPUT, { recursive: true });
  const selected: string | undefined = process.argv[2];
  for (const [feature, run] of Object.entries(FEATURES))
    if (selected === undefined || selected === feature)
      await benchmark(feature, run);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
