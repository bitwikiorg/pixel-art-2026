---
layout: research
title: Evidence from the marker task
scripts:
  - /assets/js/evidence.js
---

# Can the field tell which marker is which?

A relation should reverse when its arguments switch. We trained nine models, evaluated every legal pair at separations two through eight, then checked each answer against the answer for its reversal. The distinction matters most at long distances.

## The view from one marker

On a 12×12 board, put A in the upper left corner. B can be to the right or below. Two of the four labels are impossible before B is even shown. A rule that always chooses the direction with the most room scores **54.46%** on the full far distribution. It needs no learned parameters. The best of the three model averages in these fresh fits was **47.25%**.

<div class="plot" data-plot hidden>
  <div class="plot-controls">
    <label>Measure <select id="quantity"><option value="correct">Correct answer</option><option value="both">Both orders correct</option><option value="reverse">Consistent reversal</option></select></label>
    <label>Seed <select id="trial"><option value="">Three-seed mean</option><option>7</option><option>17</option><option>29</option></select></label>
  </div>
  <div id="pair-chart"></div>
  <label class="distance-control">Marker separation <input type="range" id="separation" min="2" max="8" value="5"><output id="gap" for="separation">5</output></label>
  <div class="plot-values" aria-live="polite"></div>
  <p id="denominator"></p>
  <script id="observations" type="application/json">{{ site.data.observations.fits | jsonify }}</script>
</div>

**Correct answer** scores individual predictions. **Both orders correct** requires the model to succeed on (A,B) and (B,A). **Consistent reversal** requires opposite predictions, even if both are wrong. Each far column averages the four distances equally, then averages the three training seeds equally.

| Predictor | Correct | Both orders correct | Consistent reversal |
|---|---:|---:|---:|
| A only | 54.46% | 32.20% | 32.20% |
| Vector | 37.34% | 12.16% | 16.96% |
| Tensor | 47.25% | 18.23% | 24.99% |
| Inner tokens | 31.61% | 2.07% | 3.07% |

The rule receives explicit coordinates. The networks receive two image channels. This is a diagnostic for available information, not a resource-matched comparison. The rule’s success does not tell us which cues a particular network used.

## Why the baseline works

At separation *d*, each direction admits 12(12−*d*) placements. The generator cycles through the four labels equally often. It samples a distance and a legal placement uniformly within that direction. The calculation below uses the ideal distribution with equal weight for each direction at each distance. For any given A and distance, every feasible direction is therefore equally probable. A deterministic rule can get exactly one of the legal choices right for each reachable A. Choosing the longest available direction always supplies such a choice. We resolve ties left, right, above, below.

There are <code>144 − max(0, 2d − 12)²</code> reachable anchors and 48(12−*d*) ordered pairs. Their ratio is the optimal accuracy from A alone under this distribution. At distances five through eight the counts are 144/336, 144/288, 140/240 and 128/192. Their arithmetic mean is 61/112. The sampled 627/1,152 on the historical test sets is a separate, finite-sample observation.

A stricter check keeps A fixed and puts B in each of the four directions in turn. At distance five only four central anchors allow a full set. **None of the nine fits solved a complete set at that distance.** At six through eight there is no complete set, so that measure is undefined. Enlarging the grid to at least 17×17 would permit all four directions at distance eight around a single central anchor. A larger grid would support more anchors.

## Did repeated training pairs explain the near scores?

Across the three original test draws, 836 of 1,152 near rows were present in their respective training sets. We separated all 1,296 legal near pairs by training membership for each fresh fit. Each percentage below pools correct responses and denominators over the three seeds within one architecture.

| Model | Seen pair | Unseen pair |
|---|---:|---:|
| Vector | 90.20% | 90.86% |
| Tensor | 81.22% | 82.31% |
| Inner tokens | 54.88% | 56.24% |

Repeated examples compromise the description of the original test as fully independent. These fresh runs give no evidence of a drop on unseen near pairs in the pooled estimates. A reversed pair or a translated version can still have occurred in training. These observations cannot certify transfer to a new spatial rule.

## Replication record

The [recorded benchmark]({{ '/experiment/primitive-benchmark/' | relative_url }}) retains the earlier results. Below, each fresh fit is evaluated on its original 384-row near and far draws before rounding. Agreement requires both scores to match the archive at its stored precision.

| Model | Seed | Near | Far | Matches archive |
|---|---:|---:|---:|---|
{% for fit in site.data.observations.fits %}| {{ fit.mode }} | {{ fit.seed }} | {{ fit.near | times: 100 | round: 2 }}% | {{ fit.far | times: 100 | round: 2 }}% | {% if fit.matches_archive %}Yes{% else %}No{% endif %} |
{% endfor %}

Seven of nine fits agreed. Separate seed-7 reruns of the standard command produced 76.82% near and 24.48% far for the vector, and 57.81% near and 27.86% far for the tensor. We have not isolated the cause of the variation. The exhaustive checks describe the nine fresh fits in the table. They do not recover historical weights. Three seeds are too few to establish a general ranking. Reversals share examples, and repeated runs share evaluation inputs.

## When does the same seed diverge?

We repeated seed 7 twice per combination of model and CPU thread count. We compared the parameter bytes at initialization and after each of 144 AdamW updates. Each score below uses the same 384 far examples. These diagnostic repeats are excluded from the nine-fit estimates.

| Model | Threads | First different update | Far, run 1 | Far, run 2 |
|---|---:|---|---:|---:|
| Vector | 1 | None | 34.11% | 34.11% |
| Vector | 4 | 1 | 20.83% | 24.48% |
| Tensor | 1 | None | 39.84% | 39.84% |
| Tensor | 4 | None | 35.42% | 35.42% |

The four-thread vector pair had identical initial parameters. Its weights already differed at the first update, before any evaluation. The two four-thread tensor runs matched the archive, although the original fresh tensor fit differed. Changing the thread count changed both models’ scores in this environment.

A shorter test repeated the first batch eight times per condition. Within each condition, the input, initial parameters, forward results, gradients before and after clipping, and updated parameters each had one distinct fingerprint. That isolated test did **not** reproduce the divergence. The evidence localizes one discrepancy in time but does not identify a responsible operator. Single-thread execution was repeatable in these pairs. It is not a guarantee across systems.

[Replay observations](https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/results/seed-7-replay.json) · [PyTorch reproducibility notes](https://github.com/pytorch/pytorch/blob/main/docs/source/notes/randomness.md)

## Reproduce the audit

The recorded environment used PyTorch 2.8.0 CPU with four intra-operation threads, batch size 128, 1,536 training examples, 12 epochs, six recurrent updates and 16 state scalars per address. Split generation uses independent seed offsets for near and far samples. The code enumerates 2,352 ordered pairs per fit. Each pair and its reversal use the same prediction table. The 2,352 rows contain 1,176 unordered pairs.

```bash
export OMP_NUM_THREADS=4 MKL_NUM_THREADS=4
for mode in vector tensor transformer
do
  for seed in 7 17 29
  do
    python experiments/pair_audit.py "$mode" "$seed" > "$mode-$seed.json"
  done
done
python experiments/marker_control.py
node experiments/field_checks.js
python scripts/audit_observations.py

# The replay also requires NumPy for byte comparisons.
for t in 1 4
do
  OMP_NUM_THREADS=$t MKL_NUM_THREADS=$t python experiments/step_replay.py
  OMP_NUM_THREADS=$t MKL_NUM_THREADS=$t python experiments/step_replay.py --full
done
```

[Training and evaluation code](https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/pair_audit.py) · [Raw counts by seed and distance](https://github.com/bitwikiorg/pixel-art-2026/blob/main/_data/observations.json) · [Experimental method]({{ '/research/02-experiment-protocol/' | relative_url }}) · [Browser model]({{ '/experiment/learned-local-field/' | relative_url }})

The browser model has a different writer, update, optimizer and sample generator. Its live one-marker score uses its own test examples. Keep those measurements separate from these CPU fits.
