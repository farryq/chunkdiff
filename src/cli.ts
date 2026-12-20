import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { compareStrategies, createDemoDoc, formatMarkdown, formatText, type ChunkStrategy } from "./chunkdiff.js";

const VERSION = "0.2.0";

function main(): void {
  const args = process.argv.slice(2);
  if (args.includes("-h") || args.includes("--help")) {
    console.log(`chunkdiff v${VERSION} — RAG chunking strategy comparator

Usage:
  chunkdiff <doc.md> [--size-a 200 --overlap-a 20 --mode-a fixed] [--size-b 400 --overlap-b 50 --mode-b markdown] [--max-overhead 25] [--out file] [--format text|json|markdown]
  chunkdiff --demo [--format text|json|markdown]`);
    return;
  }
  if (args.includes("-v") || args.includes("--version")) {
    console.log(VERSION);
    return;
  }

  const getFlag = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const a: ChunkStrategy = {
    size: Number(getFlag("--size-a") ?? 200),
    overlap: Number(getFlag("--overlap-a") ?? 40),
    mode: (getFlag("--mode-a") === "markdown" ? "markdown" : "fixed"),
  };
  const b: ChunkStrategy = {
    size: Number(getFlag("--size-b") ?? 300),
    overlap: Number(getFlag("--overlap-b") ?? 30),
    mode: (getFlag("--mode-b") === "fixed" ? "fixed" : "markdown"),
  };
  const format = args.includes("--markdown") ? "markdown" : getFlag("--format") ?? "text";
  const outFile = getFlag("--out");
  const maxOverheadRaw = getFlag("--max-overhead");
  const maxOverhead = maxOverheadRaw !== undefined ? Number(maxOverheadRaw) : undefined;

  let text = "";
  let source = "demo.md";
  if (args.includes("--demo")) {
    text = createDemoDoc();
  } else {
    const valued = new Set(["--size-a", "--overlap-a", "--mode-a", "--size-b", "--overlap-b", "--mode-b", "--format", "--out", "--max-overhead"]);
    const file = args.find((x, i) => !x.startsWith("-") && !valued.has(args[i - 1] ?? ""));
    if (!file) {
      console.error("Error: provide <doc.md> or --demo");
      process.exit(2);
    }
    source = file;
    text = readFileSync(resolve(file), "utf8");
  }

  const report = compareStrategies(text, a, b, source);
  const output = format === "json" ? JSON.stringify(report, null, 2) : format === "markdown" ? formatMarkdown(report) : formatText(report);
  if (outFile) writeFileSync(resolve(outFile), output + "\n", "utf8");
  else console.log(output);

  if (maxOverhead !== undefined && report.b.overlapOverheadPct > maxOverhead) {
    process.exit(1);
  }
}

main();
