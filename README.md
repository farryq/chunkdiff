# @farryq/chunkdiff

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

## License

MIT © farryq
