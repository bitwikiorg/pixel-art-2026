---
layout: research
title: Experimental Method
---

# Experimental method

A useful experiment isolates one primary question, defines the source information, states the computational mechanism, measures an observable outcome, and counts the resources required to obtain it.

```text
SOURCE            independent input information
INTERPRETATION    state associated with an address
OPERATION         deterministic or learned rule
OUTPUT            produced object or decision
MEASUREMENT       numeric result
RESOURCE LEDGER   bits, state, parameters, side information, runtime
BOUNDARY          conclusions not licensed by the measurement
```


## Separate the sampler, the rule and the learner

[Shortcut learning](https://arxiv.org/abs/2004.07780) motivates testing a restricted predictor. [CLEVR](https://arxiv.org/abs/1612.06890) illustrates how controlled generation can expose which operations a problem requires. In the marker task, begin with a predictor that discards B. Next, hold A fixed and move B. Finally, exchange the two markers and invert the target.

Keep ordered coordinates, seeds and labels. Group a pair together with its reversal before splitting if the goal is transfer to unseen relations. For translation transfer, also hold out whole sets of translated arrangements. Separate unseen coordinates, unseen distances and unseen operations in the report. These splits impose different demands.

If a shortcut survives, rerun the task on a larger grid with all four directions legal per anchor, a direction-balanced draw for every anchor and distance, and a held-out set of anchors. Stratify by distance from the boundary. A good score there would still leave the site of computation unresolved. [See the exhaustive checks and their denominators]({{ '/research/14-evidence/' | relative_url }}).

## Evidence classes

**Exact** evidence applies when a deterministic property can be checked bit-for-bit or address-by-address. A codec either reconstructs every bit or it does not.

**Mechanics** evidence applies when executable state transitions are real but no objective has trained them. Complex motion can be interesting without being evidence of learning.

**Learned** evidence applies when parameters are optimized on a defined training distribution and evaluated on held-out data.

**Benchmark** evidence adds repeated controlled comparisons, including random seeds and explicit resource constraints.

**Procedural baseline** evidence applies to a deterministic generative interpreter. It can establish reproducible generative structure without implying learned intelligence.

## Exact-code standards

Property tests should verify the advertised mathematical behavior rather than only proving that code executes.

Examples include:

- random bitstream → bytes → bitstream identity;
- CRC-32 reference vector `123456789 → CBF43926`;
- exhaustive single-bit Hamming(7,4) correction;
- exact motif dictionary encode/decode round-trips;
- Hopfield energy non-increase under sequential asynchronous updates;
- complete-field hypervector query accuracy;
- CPU reference equality for GPU operators;
- deterministic genome reproduction after regeneration.

A rendered interface can fail while an algorithm is correct, and an interface can appear correct while an algorithm is wrong. Runtime smoke tests and algorithmic property tests therefore answer different questions.

## Learned-model standards

A learned result should report at least:

- training and test distributions;
- held-out metric;
- number of trainable parameters;
- scalar state per address;
- update or recurrent depth;
- optimizer and number of training examples;
- random seeds;
- runtime or approximate compute;
- relevant baselines;
- failure cases and variance.

Results from two implementations should not be combined merely because they share a task name. A browser model and a CPU reference may differ in initialization, optimizer, architecture, batch size, or training schedule.

## Spatial-relation baseline

The four-way relation task predicts LEFT, RIGHT, ABOVE, or BELOW for two aligned markers on a 12×12 field.

Repeated 3×3 convolution expands the receptive radius with recurrent depth. Success therefore has a conventional recurrent-convolution explanation. The useful measurement is not only one aggregate accuracy but a surface such as

```text
A(distance, update_steps)
```

which can reveal whether harder spatial separations require more iterative computation.

## Resource matching

Architecture comparisons depend on what is held constant.

### Equal state

Fix the number of scalar state values per outer address. Internal organization may differ, while parameter count and compute can change.

### Approximately equal parameters

Choose model sizes with similar trainable parameter counts. Internal state and operator cost may differ.

### Approximately equal compute

Match FLOPs, measured inference time, or another operational compute budget. Parameter count and state allocation may differ.

These are different scientific questions. A result under one constraint should not be presented as though it answered all three.

## Strong architecture controls

A serious comparison can include:

- flattened MLP;
- feed-forward CNN;
- recurrent CNN;
- Neural Cellular Automaton;
- pixel-token Transformer;
- graph message-passing network;
- vector-valued local field;
- tensor-valued cell;
- internal-token cell;
- hybrid local/global field.

The control set should be chosen to isolate the mechanism of interest rather than to maximize the number of models.

## Compression protocol

Compression requires total rate accounting:

```text
carrier bits
+ metadata
+ dictionary or codebook
+ instance-specific side information
+ persistent hidden state
+ model cost under a declared amortization rule
```

Then measure exact reconstruction, distortion, perceptual quality, or retained task utility. High dimensionality alone is not compression.

A fair result is a curve, not a single visually appealing example:

```text
stored bits ↔ distortion
stored bits ↔ useful task performance
```

## Memory protocol

Memory requires the source to become unavailable before retrieval:

```text
write → remove source → delay/interference → query
```

Relevant measurements include capacity, retrieval accuracy, corruption tolerance, interference, overwrite, retention duration, and stored-state cost.

Error correction, Hopfield recall, masked reconstruction, and NCA regeneration are different mechanisms. Combining them into one generic “recovery” score can hide what each system is actually doing.

## Causal inspection

Visualizing hidden state is descriptive. Causal evidence requires intervention.

Useful interventions include:

- mute a cell or region;
- freeze its state through time;
- swap two internal states;
- zero fast or slow memory;
- replace hidden state while preserving the visible carrier;
- remove one communication edge or attention path;
- measure the resulting output change.

A stable functional role is stronger when the intervention changes behavior in the predicted way across examples and seeds.

## Progression from mechanism to stronger conclusion

```text
specified question
→ executable mechanism
→ property tests
→ learned task when appropriate
→ matched controls
→ repeated seeds
→ resource-controlled benchmark
→ stronger interpretation only if the result survives
```

Negative and unstable results are valuable when they identify mechanisms that do not justify their cost or protocols that are not yet reliable.

## Relational composition and persistent addresses

[Experiment 0 · Results, step curves and interventions]({{ '/research/15-composition/' | relative_url }}) covers unit directional chains with three address schedules. It tests length transfer with a known order-independent solution. Recovering a chain from unordered facts or handling distractors remains open.

The original [Experiment 0](https://github.com/bitwikiorg/pixel-art-2026/issues/1) asks whether a model trained on chains of **2–4 relations** can compose **5–8 relations**. The running [two-marker experiment]({{ '/experiment/learned-local-field/' | relative_url }}) varies the distance between endpoints of a single relation. The two tests share numbers but measure different kinds of generalization.

### Composition and address controls

For example, if A is left of B, B is above C and C is right of D, decide what follows about A relative to D. Above follows on the vertical axis for aligned moves. Left and right cancel only when their lengths agree. Record the displacement convention before scoring.

Compare persistent addresses, a fixed random assignment and a fresh permutation after each update. Match the writer, update count, readout and resource budget. If the fixed assignment performs like persistent addresses and both beat the fresh permutation, the result supports stable identity. A Cartesian advantage needs the additional comparison against the fixed assignment. Record the actual permutation alongside the weights.

Probe each intermediate proposition by update. Patch the putative representation of one proposition into a matched case, then check which downstream conclusions change. Compare with the same intervention in an unrelated region of equal area. A successful probe alone shows decodability.

### Distinct versions of the experimental program

- The initial seven proposals cover composition, hierarchy, scale reuse, functional roles, semantic rate, hierarchy geometry and damage.
- The ten-lab program adds shortest paths, learned layout, quantization and recurrence depth.
- The expanded program numbers its proposals 0–18. Its number 13 means reasoning traces. The current instrument 13 is Mathematical Organism.

These proposals remain open unless accompanied by measured results for that exact task. The original comparison plan calls for at least five independent seeds, accuracy against update count and matched parameter and compute controls. The three-seed smoke tests serve a different purpose.

<details class="definition-drawer"><summary>Earlier formulations and sources</summary>
<p>These are historical texts. Experiment numbers, status labels and claims refer to their own edition.</p>
<ul>
<li><a href="https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/history/research/composition.md">Experiment 0 — the smallest decisive test · Metrics</a> · <code>22ebab3</code></li>
<li><a href="https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/history/research/ten-labs.md">Lab 1 — Trainable local recurrent field · Lab 2 — Persistent address versus shuffled state</a> · <code>d638519</code></li>
<li><a href="https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/history/research/intermediate.md">Experiment 0 — Original multidimensional field dynamics · Experiment 1 — Pixel interpretation ladder</a> · <code>4607b12</code></li>
<li><a href="https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/history/research/nineteen-experiments.md">Status vocabulary · Experiment 0 — Original multidimensional field dynamics</a> · <code>ce999c3</code></li>
<li><a href="https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/history/editions/02-experiment-protocol/4d3f336-02-experiment-protocol.md">Canonical atlas · Evidence labels</a> · <code>4d3f336</code></li>
</ul>
</details>
