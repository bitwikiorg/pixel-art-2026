# Pixel Photon Lab — Multidimensional Pixel Fields

Pixel Photon Lab is a public research library and experiment atlas for one broad question:

> **What computational object should occupy a pixel address, how should many such objects interact, and what useful representation, memory, compression, computation or reasoning is obtained for the measured cost?**

The project begins with a strict foundation:

```text
16 × 16 binary field = 256 source bits = 32 packed bytes
```

From that known carrier, experiments add reliability, memory, dictionaries, high-dimensional representations, learned state, GPU computation and generative interpreters while accounting for the extra state and parameters they require.

## Website

https://bitwikiorg.github.io/pixel-art-2026/

## Site structure

- [Foundations](learn/index.md) introduces address, state and interpretation.
- [Experiments](experiment/index.html) lists 15 browser experiments and one recorded benchmark.
- [Research](research/index.md) connects the thesis to controls, open hypotheses and evidence.
- [Glossary](glossary/index.md) and [references](research/04-references.md) link terminology to primary sources.
- [Code and replication](experiments/README.md) covers browser checks and CPU models.

## Experiment 0

[Spatial topology and relation chains](https://bitwikiorg.github.io/pixel-art-2026/research/15-composition/) compares three matched address schedules across five seeds and two training depths. [Code](experiments/composition.py) · [Counts and fixed permutations](_data/composition.json) · [Protocol and results](research/15-composition.md)

## What the two-marker task measures

[Exhaustive checks](research/14-evidence.md) cover 2,352 legal ordered pairs per fit. On the far distances an analytic rule using A alone scores 54.46%. The strongest of the three fresh model means is 47.25%. This makes a high score relative to uniform guessing insufficient evidence of relational computation. The task also leaves generalization to longer chains of relations untested.

[Counts](_data/observations.json) · [Replication discrepancies](experiments/results/seed-7-replay.json) · [Original benchmark](experiments/results/equal-state-audit.json)

## Reusing the catalogue

[Download the JSON catalogue](https://bitwikiorg.github.io/pixel-art-2026/experiment/catalogue.json). Join experiments, applications and references by string ID. Application entries describe proposed uses, comparison procedures, failure checks and related instruments. Example uses have not been validated as products.

## Canonical experiments

The source of truth is `_data/experiments.json`.

Current atlas:

1. Binary Pixel Carrier
   - 01C. Color Pixel Carrier
2. Corruption & Error Correction
3. Associative Pixel Memory
4. Visual Motif Codec
5. Hypervector Field
6. Pixel Interpretation Sandbox
7. Learned Local Vector Field
8. WebGPU Pixel Compute
9. Masked Binary Reconstruction
10. Primitive Resource Benchmark
11. Pixel Genome
12. Pixel Organism
13. Mathematical Organism
14. Programmable Pixel Relay

A1. Fixed Field Dynamics (active mechanics)

[Research history and reproducible earlier instruments](experiments/history/README.md)

Run `node experiments/compare.js` for paired carrier, genome and organism results. Use `python3 experiments/editions.py --find "scale reuse"` to locate earlier formulations. The comparison tools work without other branches or Git history.

Every experiment identifies its source information, interpretation, operation, measurement, evidence class, and boundary.

## Evidence discipline

The site separates:

- **EXACT** deterministic operators/codecs;
- **MECHANICS** fixed-rule dynamics;
- **LEARNED** optimized models with held-out tests;
- **BENCHMARK** repeated controlled comparisons;
- **PROCEDURAL BASELINE** deterministic generative interpreters.

A larger state is not automatically more information. Resource accounting distinguishes source bits, hidden state, metadata/side information and shared model parameters.

## Python references

```bash
pip install -r experiments/requirements.txt
python experiments/mpf_relations.py --epochs 20 --steps 6
python experiments/pixel_primitives.py --mode tensor
python experiments/benchmark_primitives.py --protocol equal-state
python experiments/masked_binary.py
```

## Validation

CI performs:

- JavaScript syntax checks over all JS source/tests;
- behavioral/property tests for deterministic primitives;
- Python syntax and lint checks;
- experiment-registry validation;
- production Jekyll build;
- rendered internal-link and fragment validation;
- stale-lab/duplicate-ID checks.

GitHub Pages deploys from `main`.
