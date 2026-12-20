import { describe, expect, it } from "vitest";
import { compareStrategies, createDemoDoc } from "../src/index.js";

describe("chunkdiff v0.2.0", () => {
  it("reports lower overhead for markdown strategy than overlapping fixed strategy", () => {
    const r = compareStrategies(
      createDemoDoc(),
      { size: 200, overlap: 40, mode: "fixed" },
      { size: 300, overlap: 0, mode: "markdown" },
      "demo.md"
    );
    expect(r.b.overlapOverheadPct).toBeLessThanOrEqual(r.a.overlapOverheadPct);
  });
});
