import { describe, expect, it } from "vitest";
import { compareStrategies, createDemoDoc, formatMarkdown, formatText } from "../src/index.js";

describe("chunkdiff", () => {
  it("compares fixed vs markdown chunking strategies cleanly", () => {
    const report = compareStrategies(
      createDemoDoc(),
      { size: 200, overlap: 40, mode: "fixed" },
      { size: 300, overlap: 30, mode: "markdown" },
      "demo.md"
    );
    expect(report.rawTokens).toBeGreaterThan(200);
    expect(report.a.chunks).toBeGreaterThan(0);
    expect(report.b.chunks).toBeGreaterThan(0);
    expect(report.b.splitHeadings).toBe(0);
    expect(formatText(report)).toContain("chunkdiff: demo.md");
    expect(formatMarkdown(report)).toContain("| Overlap Overhead |");
  });
});
