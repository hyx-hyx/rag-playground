<div align="center">

# RAG Playground

**RAG, taken apart — a zero-dependency, interactive visualizer for Retrieval-Augmented Generation**

Chunking / Embedding / Retrieval / Generation — tweak every parameter by hand and watch how the vector space decides each answer.

**[Live Demo](https://hyx-hyx.github.io/rag-playground/)** · **[中文 README](README.md)**

</div>

<p align="center">
  <img src="docs/demo.gif" alt="One-click demo: chunk → embed → retrieve → generate" width="880" />
  <br />
  <sub>One-click walkthrough: chunking → embedding → retrieval → generation (~16s)</sub>
</p>

> Most RAG tutorials tell you "retrieve, then generate" and stop there.
> This playground lets you **drag sliders, type questions, and click nodes** — so you can see for yourself how chunking cuts sentences, how embeddings cluster, and how Top-K decides what the model is allowed to see.

## What it demonstrates

| Step | What you see | What you can touch |
| --- | --- | --- |
| 01 Chunking | A document sliced by a sliding window, with cut marks highlighted in red | Chunk size / overlap — watch the "complete chunks" count change |
| 02 Embedding | Every chunk lands in a 2D semantic space; similar chunks cluster together | Hover nodes to read chunks, use the legend to understand clusters |
| 03 Retrieval | The query vector connects to its Top-K chunks; irrelevant chunks fade out | Switch questions, change K, watch the ranking re-order live |
| 04 Generation | The assembled prompt + an answer with citation numbers | One click to generate and see how the answer cites chunk IDs |

<p align="center">
  <img src="docs/step1-chunking.png" alt="Chunking" width="420" />
  <img src="docs/step2-embedding.png" alt="Embedding" width="420" />
</p>
<p align="center">
  <img src="docs/step3-retrieval.png" alt="Retrieval" width="420" />
  <img src="docs/step4-generation.png" alt="Generation" width="420" />
</p>

## Quick start

```bash
# Option 1: just open it
index.html

# Option 2: local static server (recommended)
npx serve .
# or
python -m http.server 8080
```

No build step, no npm dependencies, no backend. Three files are all it takes:

```
rag-playground/
├── index.html        # page structure
├── asset/
│   ├── data.js       # corpus, vector coordinates, preset questions (swap in your own)
│   ├── app.js        # chunking / retrieval / rendering (~500 lines)
│   └── style.css     # dark design system
└── docs/             # screenshots
```

## Why it's worth a look

- **Zero dependencies**: clone and run. Easy to fork, easy to modify.
- **Real mechanics**: Chinese 2-gram cosine similarity + keyword boosting — retrieval is computed, not hard-coded.
- **Interview friendly**: every parameter maps to a common interview question — chunk size trade-offs, Top-K, RAG vs. fine-tuning.
- **A template**: replace `data.js` with your domain corpus and you have a vertical retrieval demo.

## Who it's for

- Engineers who want to understand RAG without reading a long article
- Candidates preparing for LLM interviews who need a concrete mental model they can explain to others
- Product and pre-sales teams who need to demo what retrieval augmentation actually does

## Roadmap

- [ ] Recorded GIF autoplay on first screen
- [ ] Import your own TXT / Markdown documents
- [ ] Optional real Embedding API integration (still offline by default)
- [ ] Light / dark theme switch
- [ ] English UI

## License

MIT

---

If this project helped RAG click for you, a star is the best support.
