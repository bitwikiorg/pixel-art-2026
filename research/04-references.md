---
layout: research
title: References
---

# References

This bibliography includes peer-reviewed research, preprints, standards and technical documentation. Preprints report claims that may change during review. Creative projects, games, artworks, and aesthetic examples are treated separately as inspiration and are not part of the research bibliography.

## Field programs and generality

### Viroli et al. — A Higher-order Calculus of Computational Fields (2016 preprint)

A typed account of aggregate programs and their execution on local devices. A moving computation needs a rule for aligning neighbors and their histories.

- [Formal semantics](https://arxiv.org/abs/1610.08116)

### Battaglia et al. — Relational inductive biases, deep learning, and graph networks (2018)

Separates node, edge and global operations. A spatial layout makes a testable contribution only if the comparison controls the information passed along those edges.

- [Graph networks](https://arxiv.org/abs/1806.01261)

### Xie et al. — Neural Fields in Visual Computing and Beyond (2021 preprint)

A coordinate can query a shared function. Compare the cost of storing that function with a table of persistent cell states.

- [Survey](https://arxiv.org/abs/2111.11426)

### Cai, Shin and Song — Making Neural Programming Architectures Generalize via Recursion (2017)

Recursive calls provide a way to vary problem size while preserving a local contract. Test base cases and composition separately.

- [Program induction](https://arxiv.org/abs/1704.06611)

### Béna et al. — A Path to Universal Neural Cellular Automata (2025 preprint)

Matrix operations and a classifier inside a cellular state provide a concrete comparison for a field that executes programs. A set of implemented operations leaves universality open.

- [Computational primitives](https://arxiv.org/abs/2505.13058)

### Chan — Lenia, Biology of Artificial Life (2018 preprint)

Continuous cellular dynamics yield autonomous patterns. Distinguish persistence under local interaction from reconstructing a body from its genome.

- [Artificial life](https://arxiv.org/abs/1812.05433)

## Evaluation and shortcuts

### Johnson et al. — CLEVR (2017)

Controlled scene construction separates individual operations and supplies the intended answer program. The lab can vary one factor while fixing the others.

- [Diagnostic visual reasoning](https://arxiv.org/abs/1612.06890)

### Islam, Jia and Bruce — How Much Position Information Do Convolutional Neural Networks Encode? (2020)

Convolutions can carry absolute position cues. Test their contribution separately from the label bias induced by the placement sampler.

- [Spatial information](https://arxiv.org/abs/2001.08248)

### Geirhos et al. — Shortcut Learning in Deep Neural Networks (2020)

A decision rule can work under one sampling process and fail under a distribution change. The marker audit constructs such a rule explicitly.

- [Shortcut learning](https://arxiv.org/abs/2004.07780)

### Graves, Wayne and Danihelka — Neural Turing Machines (2014)

A controller reads and writes external memory. Compare retention after input removal with a controller allowed the same state budget.

- [Memory addressing](https://arxiv.org/abs/1410.5401)

### Ballé, Laparra and Simoncelli — End-to-end Optimized Image Compression (2016 preprint)

Quantization and coding cost belong in a reconstruction comparison. Latent width alone gives no compressed file size.

- [Rate and distortion](https://arxiv.org/abs/1611.01704)

## Weight generation, symmetry and editing

### Ha, Dai and Le — HyperNetworks (2016 preprint)

One network generates another network’s weights. Account for the generator and distinguish generated weights from activations.

- [Hypernetworks](https://arxiv.org/abs/1609.09106)

### Navon et al. — Equivariant Architectures for Learning in Deep Weight Spaces (2023)

Permuting hidden channels can preserve function. Raw parameter positions require a symmetry-aware interpretation.

- [Weight symmetries](https://arxiv.org/abs/2301.12780)

### Zhou et al. — Neural Functional Transformers (2023)

Attention can operate on parameters. Compare weight-space processing with attention over tokens within an address.

- [Neural functionals](https://arxiv.org/abs/2305.13546)

### Li et al. — WeightCode (November 2026 preprint)

Programs modify parameters to add behavior. Test preservation of existing functions on a separate set.

- [Direct parameter editing](https://arxiv.org/abs/2611.25476)

### Hu et al. — Exploring Weight-Space Programming (November 2026 preprint)

Variation between editing trajectories makes selection cost and transfer essential to report.

- [Editing trajectories](https://arxiv.org/abs/2611.09382)

### Ahmed — Exploring weight-space programming and memorization (November 2026 preprint)

Probes what an agent can infer from accessible weight patterns and familiar dataset priors. Reading probes and executed interventions answer different questions.

- [Reading controls](https://arxiv.org/abs/2611.08070)

### Elsayed et al. — Looped Weight-Space Programming (December 2026 preprint)

A written update inside a repeated block separates the existence of a working solution from the ability of a training recipe to discover it. Reported results await independent replication here.

- [Constructive controls](https://arxiv.org/abs/2612.41432)

## Spatial computation and neural parameters

### Hewitt, Bishop and Steiger — A Universal Modular ACTOR Formalism for Artificial Intelligence (1973)

Actors share a message interface while their internal implementations can differ.

- [IJCAI proceedings](https://ijcai.org/proceedings/1973/31)

### Ackley, Cannon and Williams — A Movable Architecture for Robust Spatial Computing (2013)

The Movable Feast Machine associates behavior with movable objects. Compare its asynchronous updates with the synchronous [fixed field]({{ '/experiment/dynamics/' | relative_url }}).

- [The Computer Journal](https://doi.org/10.1093/comjnl/bxs129)

### Schürholt et al. — Hyper-Representations as Generative Models (2022)

An encoder learns from a collection of trained networks. Sampling the learned representation yields candidate network weights.

- [Research paper](https://arxiv.org/abs/2209.14733)

### Schürholt et al. — Towards Scalable and Versatile Weight Space Learning (2024)

SANE represents subsets of network weights as tokens. The tokens describe model parameters, distinct from activations produced by a particular input.

- [Research paper](https://arxiv.org/abs/2406.09997)

## Information, coding, and memory

### Shannon — A Mathematical Theory of Communication (1948)
**Relevance:** finite information, coding, entropy, and communication-channel foundations.

- [Bell System Technical Journal DOI](https://doi.org/10.1002/j.1538-7305.1948.tb01338.x)

### Hamming — Error Detecting and Error Correcting Codes (1950)
**Relevance:** explicit redundancy and block error correction used by the reliability baseline.

- [Bell System Technical Journal DOI](https://doi.org/10.1002/j.1538-7305.1950.tb00463.x)

### Hopfield — Neural networks and physical systems with emergent collective computational abilities (1982)
**Relevance:** associative memory, attractor dynamics, and the dense weight storage used by the Hopfield experiment.

- [PNAS](https://www.pnas.org/doi/10.1073/pnas.79.8.2554)

### Attractor networks
**Relevance:** academic background for recurrent fixed points and content-addressable memory.

- [Scholarpedia](https://www.scholarpedia.org/article/Attractor_network)

## Color, colorimetry, light, and compositing

### CIE — Colorimetry, 4th Edition (CIE 015:2018)
**Relevance:** standard basis for tristimulus colorimetry, chromaticity, reference conditions, and color-difference work.

- [CIE publication](https://www.cie.co.at/publications/colorimetry-4th-edition)

### ISO/CIE 11664 series
**Relevance:** standardized definitions and formulae for CIE tristimulus values, CIELAB, CIELUV, chromaticity coordinates, and CIEDE2000 color differences.

- [ISO/CIE 11664-3 · tristimulus values](https://www.cie.co.at/publications/colorimetry-part-3-cie-tristimulus-values-2)
- [ISO/CIE 11664-5 · CIELUV and u′,v′](https://www.cie.co.at/publications/colorimetry-part-5-cie-1976-luv-colour-space-and-u-v-uniform-chromaticity-scale-1)
- [ISO/CIE 11664-6 · CIEDE2000](https://www.cie.co.at/publications/colorimetry-part-6-ciede2000-colour-difference-formula-1)

### CIE International Lighting Vocabulary
**Relevance:** controlled terminology for hue, lightness, chroma, saturation, radiometry, photometry, wavelength, transmittance, and related optical quantities.

- [CIE e-ILV](https://www.cie.co.at/e-ilv)

### W3C — CSS Color Module Level 4
**Relevance:** explicit computational definitions and conversions among sRGB, linear RGB, HSL, Lab, LCH, OKLab, OKLCH, XYZ, alpha, and gamut handling.

- [W3C specification](https://www.w3.org/TR/css-color-4/)

### W3C — Compositing and Blending Level 1
**Relevance:** alpha compositing, premultiplied color, source/backdrop roles, layer order, and blend operations.

- [W3C specification](https://www.w3.org/TR/compositing-1/)

### NIST — color and optical measurement
**Relevance:** measurement-oriented connections between physical optical quantities and colorimetric coordinates.

- [CIE Fundamentals for Color Measurements](https://www.nist.gov/publications/cie-fundamentals-color-measurements-0)
- [Principles of Optical Radiometry and Measurement Uncertainty](https://www.nist.gov/publications/principles-optical-radiometry-and-measurement-uncertainty)
- [Optical Polarization Metrology](https://www.nist.gov/programs-projects/optical-polarization-metrology)
- [Fundamental Physical Constants](https://physics.nist.gov/cuu/Constants/introduction.html)

## Local recurrent fields and cellular computation

### Mordvintsev et al. — Growing Neural Cellular Automata (2020)
**Relevance:** multidimensional cell state, local perception, a shared learned update rule, recurrence, damage, and regeneration.

- [Distill](https://distill.pub/2020/growing-ca/)
- [Cellular automata · Scholarpedia](https://www.scholarpedia.org/article/Cellular_automata)

### Randazzo et al. — Self-classifying MNIST Digits (2020)
**Relevance:** local NCA cells coordinate to solve a global classification problem.

- [Distill](https://distill.pub/2020/selforg/mnist/)

### Sandler et al. — Image Segmentation via Cellular Automata (2020)
**Relevance:** learned local cellular computation applied to semantic segmentation.

- [arXiv](https://arxiv.org/abs/2008.04965)

## Spatial memory, topology, and organization

### Parisotto & Salakhutdinov — Neural Map (2017)
**Relevance:** persistent spatially structured two-dimensional learned memory.

- [arXiv](https://arxiv.org/abs/1702.08360)

### Kohonen network / Self-Organizing Map
**Relevance:** high-dimensional observations organized on a lower-dimensional topographic grid.

- [Scholarpedia](https://www.scholarpedia.org/article/Kohonen_network)

### Sanchez-Lengeling et al. — A Gentle Introduction to Graph Neural Networks (2021)
**Relevance:** a grid is one graph topology among many; graph message passing supplies a direct control for claims about Cartesian spatial organization.

- [A Gentle Introduction to Graph Neural Networks · Distill](https://distill.pub/2021/gnn-intro/)

## Learned specialization and discrete representation

### Locatello et al. — Object-Centric Learning with Slot Attention (2020)
**Relevance:** internal slots can learn specialized object-like roles without fixed spatial addresses.

- [arXiv](https://arxiv.org/abs/2006.15055)

### van den Oord, Vinyals & Kavukcuoglu — Neural Discrete Representation Learning / VQ-VAE (2017)
**Relevance:** learned codebooks and vector quantization inside neural representations.

- [arXiv](https://arxiv.org/abs/1711.00937)

### Razavi, van den Oord & Vinyals — VQ-VAE-2 (2019)
**Relevance:** hierarchical quantized latent representations and multiscale discrete state.

- [arXiv](https://arxiv.org/abs/1906.00446)

### Vincent et al. — Stacked Denoising Autoencoders (2010)

[Learning to recover corrupted inputs](https://www.jmlr.org/papers/v11/vincent10a.html) motivates the reconstruction task. Experiment 09 uses a small supervised convolutional network, with separate controls for class imbalance and template lookup.

### He et al. — Masked Autoencoders Are Scalable Vision Learners (2022)
**Relevance:** masked reconstruction as a representation-learning objective; the lab's binary reconstruction model is intentionally a much smaller conventional control.

- [arXiv](https://arxiv.org/abs/2111.06377)

## Nested and pixel-oriented Transformer architectures

### Han et al. — Transformer in Transformer (2021)
**Relevance:** separate inner-token and outer-token attention provides direct prior art for distinguishing computation inside one outer address from attention between addresses.

- [arXiv](https://arxiv.org/abs/2103.00112)
- [NeurIPS proceedings](https://papers.nips.cc/paper/2021/hash/854d9fca60b4bd07f9bb215d59ef5561-Abstract.html)

### PixelTransformer (2021)
**Relevance:** coordinate-conditioned probabilistic pixel prediction provides a comparison point for sparse observations and arbitrary spatial queries.

- [arXiv](https://arxiv.org/abs/2103.15813)

### Rust et al. — Language Modelling with Pixels / PIXEL (2022)
**Relevance:** language represented directly through rendered pixels, useful for separating carrier modality from learned task representation.

- [arXiv](https://arxiv.org/abs/2207.06991)
- [OpenReview](https://openreview.net/forum?id=FkSp8VW8RjH)

## Hyperbolic representation

### Nickel & Kiela — Poincaré Embeddings (2017)
**Relevance:** hyperbolic embeddings for tree-like semantic hierarchies.

- [arXiv](https://arxiv.org/abs/1705.08039)

### Ganea, Bécigneul & Hofmann — Hyperbolic Neural Networks (2018)
**Relevance:** neural operations designed for hyperbolic spaces rather than treating curved coordinates as ordinary Euclidean vectors.

- [NeurIPS proceedings](https://proceedings.neurips.cc/paper/2018/hash/dbab2adc8f9d078009ee3fa810bea142-Abstract.html)

## Vector-Symbolic and Hyperdimensional Computing

### Kleyko et al. — A Survey on Hyperdimensional Computing (2021/2022)
**Relevance:** high-dimensional distributed representations, binding, bundling, and similarity retrieval.

- [arXiv](https://arxiv.org/abs/2111.06077)

### Plate — Holographic Reduced Representations (1995)
**Relevance:** foundational vector-symbolic binding using circular convolution.

- [PubMed](https://pubmed.ncbi.nlm.nih.gov/18263348/)

### Hersche et al. — Neuro-vector-symbolic Architecture for Raven's Progressive Matrices (2022)
**Relevance:** high-dimensional symbolic operations participating in relational reasoning.

- [arXiv](https://arxiv.org/abs/2203.04571)

## Generative encodings and artificial life

### Stanley — Compositional Pattern Producing Networks: A Novel Abstraction of Development (2007)
**Relevance:** peer-reviewed indirect genotype-to-phenotype encoding in which compact networks generate spatial patterns.

- [DOI](https://doi.org/10.1007/s10710-007-9028-8)

### Sims — Evolving Virtual Creatures (1994)
**Relevance:** seminal genetic encoding of both generated morphology and neural control in simulated physical environments.

- [ACM DOI](https://doi.org/10.1145/192161.192167)

### Stanley & Miikkulainen — Evolving Neural Networks through Augmenting Topologies (2002)
**Relevance:** foundational neuroevolution research on inherited network structure, mutation, crossover, speciation, and selection.

- [MIT Press DOI](https://doi.org/10.1162/106365602320169811)

## Reasoning, recurrence, and controlled depth

### Geiping et al. — Scaling up Test-Time Compute with Latent Reasoning: A Recurrent Depth Approach (NeurIPS 2025)
**Relevance:** recurrent application of a shared block increases latent computational depth at test time.

- [NeurIPS proceedings](https://proceedings.neurips.cc/paper_files/paper/2025/hash/3b01972cf31e6fa0fe29e4b8b5c2a0a1-Abstract-Conference.html)

### Rodkin et al. — Beyond Memorization: Extending Reasoning Depth with Recurrence, Memory and Test-Time Compute Scaling (Findings of ACL 2026)
**Relevance:** controlled cellular-automata-derived tasks test recurrence, memory, and additional computation for multi-step reasoning.

- [ACL Anthology](https://aclanthology.org/2026.findings-acl.2103/)

### Xu & Miikkulainen — Neural Cellular Automata for ARC-AGI (2025)
**Relevance:** gradient-trained NCA update rules applied to ARC-style abstract transformations.

- [UT Austin publication record](https://www.cs.utexas.edu/~ai-lab/pub-view.php?PubID=128129)
- [arXiv](https://arxiv.org/abs/2506.15746)

### ARC-AGI-2
**Relevance:** late-stage abstraction and reasoning benchmark after mechanism-level controls are reliable.

- [ARC-AGI-2](https://arcprize.org/arc-agi/2)

## Controlled reasoning benchmarks

- [bAbI task paper](https://arxiv.org/abs/1502.05698) — controlled textual reasoning tasks.
- [CLUTRR](https://arxiv.org/abs/1908.06177) — compositional kinship reasoning and length generalization.
- [CLEVR](https://cs.stanford.edu/people/jcjohns/clevr/) — compositional visual reasoning.
- [RAVEN](https://arxiv.org/abs/1903.02741) — Raven-style visual analogical reasoning.

## Implementation specifications and frameworks

### WebGPU and WGSL
**Relevance:** actual browser GPU API and shader language used by the WebGPU experiment.

- [WebGPU specification](https://www.w3.org/TR/webgpu/)
- [WGSL specification](https://www.w3.org/TR/WGSL/)

### TensorFlow.js
**Relevance:** browser learning runtime used by the learned local field and masked reconstruction experiments.

- [TensorFlow.js API](https://js.tensorflow.org/api/latest/)

### PyTorch
**Relevance:** reference implementation used for the resource-controlled primitive benchmark and offline model experiments.

- [PyTorch documentation](https://pytorch.org/docs/stable/index.html)

## Reading earlier bibliographies

The original reading lists mixed research papers, implementation examples, standards and creative influences. Use the lists below to trace an idea to its source. For evidence about a mechanism, check the measured quantity, the comparator and the resource budget in the paper itself.

<details class="definition-drawer"><summary>Earlier formulations and sources</summary>
<p>These are historical texts. Experiment numbers, status labels and claims refer to their own edition.</p>
<ul>
<li><a href="https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/history/research/bibliography.md">Neural Cellular Automata / recurrent fields · Persistent and structured neural memory</a> · <code>23790d6</code></li>
<li><a href="https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/history/editions/04-references/d638519-04-references.md">Essential: local recurrent fields · Spatial memory and organization</a> · <code>d638519</code></li>
<li><a href="https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/history/editions/04-references/eebbee3-04-references.md">Local recurrent fields · Spatial memory and organization</a> · <code>eebbee3</code></li>
<li><a href="https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/history/editions/04-references/61a4c11-04-references.md">Color, colorimetry, light, and compositing · Local recurrent fields</a> · <code>61a4c11</code></li>
<li><a href="https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/history/editions/04-references/530b6dc-04-references.md">Color, colorimetry, light, and compositing · Procedural pixel engineering inspirations</a> · <code>530b6dc</code></li>
<li><a href="https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/history/editions/04-references/62c8301-04-references.md">Information, coding, and memory · Color, colorimetry, light, and compositing</a> · <code>62c8301</code></li>
<li><a href="https://github.com/bitwikiorg/pixel-art-2026/blob/main/experiments/history/editions/04-references/9232c59-04-references.md">Spatial computation and neural parameters · Information, coding, and memory</a> · <code>9232c59</code></li>
</ul>
</details>
