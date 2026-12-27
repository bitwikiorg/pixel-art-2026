# Reproducing earlier Pixel Photon Lab experiments

These sources are excluded from the public Jekyll build. Their original links, commands, IDs and claims belong to the listed revisions. Use the current registry for live experiments. [revisions.json](revisions.json) maps the original branch and pull request names to full Git commit IDs.

## Compare original methods from a normal source download

Use these commands from the repository root. They work without a Git checkout.

```sh
python3 experiments/editions.py --find "semantic geography"
python3 experiments/editions.py --list research/02-experiment-protocol.md
python3 experiments/editions.py --show 22ebab3 research/02-experiment-protocol.md
python3 experiments/editions.py --diff 3fbc025 current experiments/pixel_primitives.py
python3 experiments/editions.py --diff 127c52b 84a6409 assets/js/pixel-organism.js
python3 experiments/editions.py --check
node experiments/compare.js TEST PIXEL-0001 w case-129 case-265
```

The Python reader lists the first recorded revision for each distinct version. Supply a commit prefix to retrieve the content in that revision, including inherited files. Search groups repeated lines by source path. The [index](editions/sources.tsv) identifies each original path and Git blob. Research manuscripts, readings, protocols and results are available directly. Other files share line tables in `editions/comparisons` so the reader can show historical behavior and compare implementations without loading old scripts or styles into the site. `changes.json` records path changes relative to each original parent. The check verifies the original blob IDs for the 260 commits preceding consolidation. Passing that check establishes source identity only.

The Node comparison accepts text, a genome seed, a world seed and two mutation keys. It reports exact bytes, motif cost, retrieval, the opposing memory tie rules, two luminance conventions, original and mutated rasters, and fixed-world scores. With the example keys, old updates cancel and the current mutations each change two bits. The parent and child can still have the same score.

## Research questions

| Source | Original revision | Interpretation |
|---|---|---|
| [Composition](research/composition.md) | 22ebab3 | [Issue 1](https://github.com/bitwikiorg/pixel-art-2026/issues/1) proposes training on 2–4 relations and testing on 5–8. Today's two-marker task varies separation. Its scores cannot answer the chain question. |
| [Thesis](research/thesis.md), [controls](research/controls.md), [concepts](research/concepts.md) | a019155, 36a9a9e, 817b442 | Keep hierarchy, shuffled addresses, regional transfer, geometry and damage interventions available as proposals. |
| [Ten labs](research/ten-labs.md), [intermediate](research/intermediate.md), [0–18](research/nineteen-experiments.md) | d638519, 4607b12, 3fbc025 | Numbering is local to each revision. Earlier 13 describes reasoning traces. Current 13 is Mathematical Organism. |
| [Foundations](research/foundations.md), [glossary](research/glossary.md) | 3fbc025 | Earlier lessons, definitions and reading links. |
| [Bibliography](research/bibliography.md), [primitive map](research/primitive-map.md) | 23790d6, f7aa2d0 | Follow each mechanism back to its precedents and check the scope of the claim. |
| [Generative engineering](research/generative.md), [artificial life](research/life.md) | 99721ee, 7ada74c | Examples document creative lineage. They do not establish benchmark performance. |

## Executable comparisons

Run from the repository root.

- `node experiments/history/pre-atlas/scripts/test-binary-carrier.js` exercises the integrated carrier from 3fbc025. The shared editor now runs channel corruption, restoration, storage, recall, motif coding and vector retrieval in one session. It also transfers the 32 bytes in an explicit link. Receiving labs maintain independent state after loading.
- `node scripts/test-historical-decoders.js` checks 64 identical seeds. Binary (9bc419a), indexed (e3dc764), indexed with exact mutation (84a6409) and the current six-family decoder require separate version IDs. The historical 24×24 binary raster costs 576 bits. Four indexed colors cost 1,152 bits plus 96 for a stored RGB palette. The 127c52b organism permits cancelling flips. Compare its unmutated scores in the same world and keep current mutation semantics.
- `cd experiments/history/pre-atlas` before using the [old CLI commands](pre-atlas/experiments/README.md). The earlier primitive generator samples labels randomly and relies on loader randomness. The current primitive generator balances labels by index and seeds the shuffle separately. Preserve the seed, address mapping, split, loader order and recurrent step count when comparing runs.

## Recorded results

[Replay comparisons](benchmark_replay.csv) refer to [the original results](../results/) at 9a1ed96, CPU, batch 128, grid 12×12, six updates and seeds 7, 17, 29. The state comparison used 12 epochs and 1,536/384 training/test examples. The parameter comparison used six epochs and 768/192 examples. Each match requires both near and far accuracy at stored precision. The one-thread runs matched 1/9 and 8/9 pairs respectively. The four-thread checks matched 9/9 and 8/9. Four-thread state vector and tensor comparisons use three-decimal console output. These checks do not identify the original environment. [Split counts](split_checks.csv) record overlap with training. Near-distance evaluation includes repeated examples.

## Alternative interfaces

The 06 specimen grid gives type, value, bit cost and role. Inspect the earlier template with `python3 experiments/editions.py --show d9cdffd _layouts/experiment.html`. Its proposed data fields were absent in its own registry. Current experiment and glossary search, chapter contents, and the phase illustration in the color chapter draw on 9232c59. The alternative homepage and CSS remain comparison material.
