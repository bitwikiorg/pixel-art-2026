---
layout: research
title: Experiment 0 · Spatial topology
scripts:
  - /assets/js/composition.js
---

# Do stable addresses help a field compose relations?

Reshuffling cells after each update scored **83.98%** on longer chains, compared with **62.27%** for persistent locations and **24.22%** for a fixed random map. The reshuffled model beat the persistent model in all five paired eight-update runs. This test gives no support to a persistent-address advantage.

## Follow one chain

A is one unit left of B. B is one unit above C. C is one unit right of D. Horizontal moves cancel, leaving A above D. We score the signs of both displacement components together. The nine possible answers include four diagonals and coincidence.

The input already gives the facts in chain order. Each occupied cell stores a direction. Count right minus left and down minus up and take both signs. This deterministic control solved **87,376 of 87,376** possible chains of lengths two through eight. A histogram discards order completely. Success here can reflect aggregation without learning to link entities. The earlier [marker task]({{ '/research/14-evidence/' | relative_url }}) instead varies the separation of two endpoints.

## Accuracy through time

Each curve reads the same trained decoder after zero or more updates. Only the final update was supervised. Switching training depth selects a separately trained model. The prefix probe asks whether a linear classifier can read the first two moves’ net direction from one cell.

<div class="plot" id="chain-plot" hidden>
  <div class="plot-controls">
    <label>Measure<select id="score"><option value="ood">Long chains · 5–8</option><option value="id">Short chains · 2–4</option><option value="probe">Prefix probe</option></select></label>
    <label>Training depth<select id="depth"><option>8</option><option>4</option></select></label>
    <label>Seed<select id="seed"><option value="0">Five-seed mean</option><option>7</option><option>17</option><option>29</option><option>41</option><option>53</option></select></label>
  </div>
  <div id="chain-chart"></div>
  <small id="chain-caption"></small>
  <div class="plot-values" id="chain-legend" aria-live="polite"></div>
  <details><summary>Exact scores by update</summary><table><thead><tr><th>Step</th><th>Persistent</th><th>Reshuffled</th><th>Fixed map</th></tr></thead><tbody id="chain-rows"></tbody></table></details>
  <script type="application/json" id="chain-runs">{{ site.data.composition | jsonify }}</script>
</div>

| Training depth | Address schedule | Short chains | Long chains |
|---:|---|---:|---:|
| 8 | Persistent | 98.10% | 62.27% |
| 8 | Reshuffled | 98.57% | 83.98% |
| 8 | Fixed map | 56.67% | 24.22% |
| 4 | Persistent | 98.81% | 61.37% |
| 4 | Reshuffled | 94.29% | 67.11% |
| 4 | Fixed map | 57.62% | 23.44% |

At four updates the reshuffled model won four of five long-chain comparisons with persistent addresses. The original [research protocol](https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/history/research/composition.md) specifies 8–16 updates. We use eight for the main comparison and retain the shorter pilot. The difference between depths includes retraining.

## Exact matches by seed

Each entry gives correct short chains out of 84, then correct long chains out of 512. The same splits and initial parameters apply across modes for each seed.

| Updates | Seed | Persistent | Reshuffled | Fixed map |
|---:|---:|---:|---:|---:|
| 8 | 7 | 83 / 337 | 82 / 458 | 46 / 148 |
| 8 | 17 | 80 / 318 | 84 / 433 | 47 / 126 |
| 8 | 29 | 82 / 310 | 81 / 483 | 48 / 117 |
| 8 | 41 | 83 / 311 | 84 / 363 | 52 / 113 |
| 8 | 53 | 84 / 318 | 83 / 413 | 45 / 116 |
| 4 | 7 | 83 / 342 | 82 / 369 | 56 / 150 |
| 4 | 17 | 83 / 327 | 82 / 381 | 47 / 133 |
| 4 | 29 | 83 / 301 | 77 / 367 | 43 / 111 |
| 4 | 41 | 83 / 304 | 81 / 319 | 52 / 105 |
| 4 | 53 | 83 / 297 | 74 / 282 | 44 / 101 |

Each seed shuffles the complete list of chains separately by length. A quarter of each short length goes to evaluation and the remaining 252 chains to training. Long chains use 128 distinct draws per length. Seeds can share evaluation inputs. The independent replication unit is the training seed. Five paired seeds provide limited precision and leave a null effect plausible on new tasks.

## What reaches the second cell?

After each update we follow the cell that held the second move, including through permutations. For each step a separate ridge regression with intercept and penalty 0.01 fits nine one-hot prefix labels on short training chains. Argmax accuracy on long chains was **61.91%** after one update and **63.09%** after eight for persistent addresses. For reshuffling it moved from **63.01%** to **42.89%** despite higher final answer accuracy. The fixed map stayed near 26%. The probe can exploit the second move alone, so a readable state does not establish a reasoning step.

### Patch the prefix

Negate the first two moves of each long chain to make a donor. Preserve the suffix and all permutations. After one update replace just the tracked second cell with its donor value and run the remaining seven updates. In a separate control patch the fifth cell instead. For 1,792 examples the correct answer changes. For 768 it stays the same.

| Schedule | Donor answer before patch | After second-cell patch | After fifth-cell patch | Prediction flips on unchanged targets |
|---|---:|---:|---:|---:|
| Persistent | 7 | 96 | 7 | 319 |
| Reshuffled | 10 | 151 | 10 | 269 |
| Fixed map | 78 | 199 | 78 | 261 |

The first three columns count matches to the donor answer among changed targets. The last counts any prediction change after the second-cell patch on unchanged targets. That count was zero for all fifth-cell controls. The fifth cell is often unaffected by a prefix edit, making this a weak control for perturbation magnitude. The patch influenced predictions but frequently disturbed answers that should remain stable. These observations do not establish selective causal transfer of a proposition.

## Architecture and cost

All models write four direction channels into a 16×16 field of 48 scalars per cell, starting at row 7, column 4 (zero based). A shared projection emits four channels. Each update combines the local message and its zero-padded 3×3 mean through a linear map, residual addition and tanh. A global channel maximum feeds a 48→32→9 MLP. Training uses 24 epochs, batches of 42, AdamW at 0.007 and cross-entropy.

- **Persistent** keeps each move in its original position.
- **Reshuffled** draws an independent permutation per example after every update. The first update still sees adjacent moves. Shuffling later can bring distant facts together.
- **Fixed map** permutes once before the first update and preserves that map. Initially adjacent moves can be isolated. Each seed uses a different map.

All three have **2,633 trainable parameters** and **12,288 state scalars**. A CPU profiler measured the same dense arithmetic in each mode. Each linear multiply-accumulate counts as two floating-point operations.

| Updates | Dense MACs | Profiled FLOPs including residual adds |
|---:|---:|---:|
| 4 | 640,800 | 1,330,752 |
| 8 | 1,230,624 | 2,559,552 |

Dense MACs equal `256 × (4 × 48 + steps × (48 × 4 + 8 × 48)) + 48 × 32 + 32 × 9`. The profiler excludes pooling, activations, permutation generation and memory movement from these counts. A shuffle supplies global routing at extra unpriced cost. The comparison changes communication reach as well as address persistence. A follow-up should match routing reach, include distractor facts and require entity binding before attributing any benefit to geometry.

## Reproduction

Use Python 3.12 and PyTorch 2.8.0 CPU with one thread. The first command checks geometry, permutations, labels and compute. Each training command prints a JSON record. The stored data adds the chosen depth. The fixed permutations are included. Weights are regenerated by training.

```bash
export OMP_NUM_THREADS=1 MKL_NUM_THREADS=1
python experiments/check_composition.py
for depth in 8 4; do
  for seed in 7 17 29 41 53; do
    for mode in persistent per_step fixed; do
      python experiments/composition.py "$seed" "$mode" --steps "$depth"
    done
  done
done
```

[Training and intervention code](https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/composition.py) · [Raw counts and permutations](https://github.com/bitwikiorg/pixel-art-2026/blob/main/_data/composition.json) · [Issue #1](https://github.com/bitwikiorg/pixel-art-2026/issues/1)
