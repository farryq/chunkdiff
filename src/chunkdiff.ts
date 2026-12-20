export interface ChunkStrategy {
  size: number;
  overlap: number;
  mode: "fixed" | "markdown";
}

export interface StrategyStats {
  strategy: ChunkStrategy;
  chunks: number;
  minTokens: number;
  avgTokens: number;
  maxTokens: number;
  totalIndexedTokens: number;
  overlapOverheadPct: number;
  splitHeadings: number;
}

export interface ChunkDiffReport {
  source: string;
  rawTokens: number;
  a: StrategyStats;
  b: StrategyStats;
}

export function estimateTokens(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(0, Math.round(words * 1.33));
}

function chunkFixed(text: string, size: number, overlap: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const stepWords = Math.max(1, Math.round((size - overlap) / 1.33));
  const sizeWords = Math.max(1, Math.round(size / 1.33));
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += stepWords) {
    chunks.push(words.slice(i, i + sizeWords).join(" "));
    if (i + sizeWords >= words.length) break;
  }
  return chunks;
}

function chunkMarkdown(text: string, size: number, overlap: number): string[] {
  const sections = text
    .split(/(?=^#{1,6}\s+)/m)
    .map((s) => s.trim())
    .filter(Boolean);
  const out: string[] = [];
  for (const sec of sections) {
    if (estimateTokens(sec) <= size) out.push(sec);
    else out.push(...chunkFixed(sec, size, overlap));
  }
  return out;
}

export function evaluateStrategy(text: string, strategy: ChunkStrategy): StrategyStats {
  const rawTokens = estimateTokens(text);
  const list =
    strategy.mode === "markdown"
      ? chunkMarkdown(text, strategy.size, strategy.overlap)
      : chunkFixed(text, strategy.size, strategy.overlap);

  const sizes = list.map(estimateTokens);
  const totalIndexedTokens = sizes.reduce((a, b) => a + b, 0);
  const minTokens = sizes.length ? Math.min(...sizes) : 0;
  const maxTokens = sizes.length ? Math.max(...sizes) : 0;
  const avgTokens = sizes.length ? Math.round(totalIndexedTokens / sizes.length) : 0;
  const overlapOverheadPct =
    rawTokens > 0 ? Math.max(0, Math.round(((totalIndexedTokens - rawTokens) / rawTokens) * 1000) / 10) : 0;

  let splitHeadings = 0;
  for (const chunk of list) {
    if (/^#{1,6}\s/m.test(chunk) && chunk.trimStart().match(/^#{1,6}\s/m)?.index !== 0) {
      splitHeadings++;
    }
  }

  return {
    strategy,
    chunks: list.length,
    minTokens,
    avgTokens,
    maxTokens,
    totalIndexedTokens,
    overlapOverheadPct,
    splitHeadings,
  };
}

export function compareStrategies(
  text: string,
  a: ChunkStrategy,
  b: ChunkStrategy,
  source = "doc.md"
): ChunkDiffReport {
  return {
    source,
    rawTokens: estimateTokens(text),
    a: evaluateStrategy(text, a),
    b: evaluateStrategy(text, b),
  };
}

export function createDemoDoc(): string {
  const para = (topic: string) =>
    `${topic} is critical for production AI systems because teams need deterministic validation, latency tracking, cost control, and repeatable evaluation across every pull request and model upgrade. `.repeat(6);
  return `# Overview\n${para("RAG indexing")}\n## Architecture\n${para("Vector chunking")}\n## Evaluation\n${para("Retrieval recall")}\n## Security\n${para("Prompt guardrails")}`;
}

export function formatText(r: ChunkDiffReport): string {
  const label = (s: ChunkStrategy) => `${s.mode}(size=${s.size}, overlap=${s.overlap})`;
  return [
    `chunkdiff: ${r.source} (raw ≈ ${r.rawTokens} tokens)`,
    `A: ${label(r.a.strategy)} -> chunks=${r.a.chunks} avg=${r.a.avgTokens} min=${r.a.minTokens} max=${r.a.maxTokens} overhead=${r.a.overlapOverheadPct}% splitHeadings=${r.a.splitHeadings}`,
    `B: ${label(r.b.strategy)} -> chunks=${r.b.chunks} avg=${r.b.avgTokens} min=${r.b.minTokens} max=${r.b.maxTokens} overhead=${r.b.overlapOverheadPct}% splitHeadings=${r.b.splitHeadings}`,
  ].join("\n");
}

export function formatMarkdown(r: ChunkDiffReport): string {
  const label = (s: ChunkStrategy) => `\`${s.mode}(${s.size}/${s.overlap})\``;
  return [
    `## chunkdiff Report: \`${r.source}\` (≈ ${r.rawTokens} tokens)`,
    "",
    `| Metric | A: ${label(r.a.strategy)} | B: ${label(r.b.strategy)} |`,
    `| :--- | ---: | ---: |`,
    `| Chunks | ${r.a.chunks} | ${r.b.chunks} |`,
    `| Avg Tokens | ${r.a.avgTokens} | ${r.b.avgTokens} |`,
    `| Min / Max Tokens | ${r.a.minTokens} / ${r.a.maxTokens} | ${r.b.minTokens} / ${r.b.maxTokens} |`,
    `| Indexed Tokens | ${r.a.totalIndexedTokens} | ${r.b.totalIndexedTokens} |`,
    `| Overlap Overhead | ${r.a.overlapOverheadPct}% | ${r.b.overlapOverheadPct}% |`,
    `| Mid-Chunk Headings | ${r.a.splitHeadings} | ${r.b.splitHeadings} |`,
  ].join("\n");
}
