import fs from "node:fs";
import path from "node:path";

/**
 * Tabulate the algorithms by module, marking whether `std` and `std.ranges`
 * provide each one.
 */
export async function ranges(): Promise<string> {
  const source: string = path.join(__dirname, "..", "src");
  const std: Set<string> = await load(path.join(source, "algorithm"));
  const ranges: Set<string> = await load(
    path.join(source, "ranges", "algorithm"),
  );

  let report: string =
    "## `<algorithm>` \n" +
    " module | function | `std` | `std.ranges` \n" +
    "--------|----------|-------|--------------\n";
  for (const key of [...new Set([...std, ...ranges])].sort((x, y) =>
    x.localeCompare(y),
  )) {
    const [module, func] = key.split("#");
    report += ` ${module} | ${func} | ${std.has(key) ? "O" : "X"} | ${
      ranges.has(key) ? "O" : "X"
    } \n`;
  }
  return report;
}

/** Collect `module#function` for every function a directory's modules export. */
async function load(directory: string): Promise<Set<string>> {
  const output: Set<string> = new Set();
  for (const file of await fs.promises.readdir(directory)) {
    if (!file.endsWith(".ts") || file.endsWith(".test.ts")) continue;
    else if (file === "index.ts" || file === "module.ts") continue;

    const name: string = file.slice(0, -3);
    const exports: Record<string, unknown> = await import(
      path.join(directory, file)
    );
    for (const [key, value] of Object.entries(exports))
      if (typeof value === "function") output.add(`${name}#${key}`);
  }
  return output;
}
