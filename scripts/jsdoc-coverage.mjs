import { readFile } from "node:fs/promises";
import { parseSync } from "rolldown/utils";
import { glob } from "tinyglobby";

// Fails when a declaration of the built `lib/**/*.d.ts` lacks a JSDoc
// comment. The emitted declarations hold the public API with one signature
// per overload, so each declaration, member and overload there must carry
// its own comment. Members of inline type literals and the suites are exempt.
const files = (
  await glob("lib/**/*.d.ts", {
    ignore: ["lib/**/*.test.d.ts", "lib/internal/test/**"],
  })
).sort();
if (files.length === 0)
  throw new Error("No declaration file under lib; run `pnpm build` first.");

const missing = [];
for (const file of files) {
  const text = await readFile(file, "utf8");
  const result = parseSync(file, text, { lang: "dts" });
  if (result.errors.length !== 0)
    throw new Error(`${file}: ${result.errors[0].message}`);

  // The file banner documents the module, not the declaration after it.
  const docEnds = new Set(
    result.comments
      .filter(
        (c) =>
          c.type === "Block" &&
          c.value.startsWith("*") &&
          !c.value.includes("@packageDocumentation"),
      )
      .map((c) => c.end),
  );
  const check = (node, name) => {
    let end = node.start;
    while (end > 0 && /\s/.test(text[end - 1])) --end;
    if (docEnds.has(end)) return;
    const line = text.slice(0, node.start).split("\n").length;
    missing.push(`${file}:${line} ${name}`);
  };
  const nameOf = (node) =>
    node.id?.name ??
    node.key?.name ??
    node.key?.value ??
    node.declarations?.map((d) => d.id.name).join(", ") ??
    node.type;

  const visitStatements = (statements) => {
    for (const statement of statements) {
      let declaration = statement;
      if (
        statement.type === "ExportNamedDeclaration" ||
        statement.type === "ExportDefaultDeclaration"
      ) {
        declaration = statement.declaration;
        if (declaration === null || declaration.type === "Identifier")
          continue;
      } else if (
        statement.type === "ImportDeclaration" ||
        statement.type === "ExportAllDeclaration" ||
        statement.type === "TSExportAssignment"
      )
        continue;
      check(statement, nameOf(declaration));
      visitMembers(declaration);
    }
  };
  const visitMembers = (declaration) => {
    switch (declaration.type) {
      case "ClassDeclaration":
      case "TSInterfaceDeclaration":
        for (const member of declaration.body.body)
          check(member, `${nameOf(declaration)}.${nameOf(member)}`);
        break;
      case "TSEnumDeclaration":
        for (const member of declaration.body.members)
          check(member, `${nameOf(declaration)}.${nameOf(member)}`);
        break;
      case "TSModuleDeclaration":
        if (declaration.body?.type === "TSModuleBlock")
          visitStatements(declaration.body.body);
        else if (declaration.body) visitMembers(declaration.body);
        break;
    }
  };
  visitStatements(result.program.body);
}

for (const entry of missing) console.error(entry);
if (missing.length !== 0) {
  console.error(`${missing.length} declarations lack a JSDoc comment.`);
  process.exitCode = 1;
}
