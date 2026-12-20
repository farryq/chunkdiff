# @farryq/chunkdiff

[![npm version](https://img.shields.io/npm/v/@farryq/chunkdiff.svg)](https://www.npmjs.com/package/@farryq/chunkdiff)
[![CI](https://github.com/farryq/chunkdiff/actions/workflows/ci.yml/badge.svg)](https://github.com/farryq/chunkdiff/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Zero-dependency RAG chunking strategy comparator. Compare chunk counts, token distributions, overlap overhead %, and mid-chunk heading splits before re-indexing.

## Quick Start

```bash
npx @farryq/chunkdiff --demo
npx @farryq/chunkdiff docs/guide.md --size-a 200 --overlap-a 40 --mode-a fixed --size-b 300 --overlap-b 30 --mode-b markdown --format markdown
```

## GitHub Actions

```yaml
- uses: farryq/chunkdiff@v0.1.0
  with:
    file: docs/guide.md
    size-a: "200"
    overlap-a: "20"
    size-b: "400"
    overlap-b: "50"
```

## Related Tools

- [`@farryq/ragdiff`](https://github.com/farryq/ragdiff) — RAG retrieval evaluation diff & regression gate
- [`@farryq/evalsplit`](https://github.com/farryq/evalsplit) — Deterministic eval dataset splitter & leakage checker
- [`@farryq/evaldedupe`](https://github.com/farryq/evaldedupe) — JSONL eval dataset deduplicator (exact/norm/Jaccard)

## License

MIT © farryq
