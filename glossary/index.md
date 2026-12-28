---
layout: default
scripts:
  - /assets/js/discovery.js
title: Glossary
description: Operational definitions for multidimensional pixel fields, representation, learning, memory, coding, geometry, color, and evaluation, with academic and reference links.
---
<div class="page-shell library-page" data-library-page="glossary">


  <header class="library-hero compact-library"><div>
    <div class="library-kicker">Operational definitions + sources</div>
    <h1>Glossary</h1><p class="hero-deck">Look up a term, its operational definition and its sources.</p>
  </div><canvas class="mosaic" width="112" height="30" aria-hidden="true" data-art="04"></canvas></header>
  <div class="search-tools"><label>Search terms and definitions <input type="search" data-search></label>
    <output role="status" data-result-count></output>
  </div>
  <nav class="glossary-tools" aria-label="Glossary groups"><a href="#glossary-core">Core state</a><a href="#glossary-compute">Computation</a><a href="#glossary-memory">Memory & coding</a><a href="#glossary-color">Color & light</a><a href="#glossary-geometry">Geometry</a><a href="#glossary-evaluation">Evaluation</a></nav>

  <div class="library-map glossary-map">
    <section class="library-map-row glossary-family" id="glossary-core">
      <div class="library-map-label"><small>01</small><h2>Core state</h2></div>
      <div class="glossary-card-grid">
        <article class="glossary-card" id="carrier"><h3>Carrier</h3><p>The finite state used to represent or transmit information. In the binary baseline, one spatial address carries one source bit.</p><div class="links"><a class="internal-ref" href="{{ '/carrier/' | relative_url }}">Binary carrier</a><a class="external-ref" href="https://doi.org/10.1002/j.1538-7305.1948.tb01338.x">Shannon 1948</a></div></article>
        <article class="glossary-card" id="computational-pixel"><h3>Computational pixel <small>· project definition</small></h3><p>A spatial address plus finite carrier or computational state plus an interpretation. The internal object is not restricted to visible RGB.</p><div class="links"><a class="internal-ref" href="{{ '/learn/' | relative_url }}">Foundations</a><a class="external-ref" href="https://en.wikipedia.org/wiki/Pixel">Pixel · Wikipedia</a></div></article>
        <article class="glossary-card" id="source-information"><h3>Source information</h3><p>Independent information supplied before derived representations, hidden state, model parameters, metadata, or side information are added.</p><div class="links"><a class="internal-ref" href="{{ '/research/00-research-thesis/' | relative_url }}">Research thesis</a><a class="external-ref" href="https://en.wikipedia.org/wiki/Information_theory">Information theory · Wikipedia</a></div></article>
        <article class="glossary-card" id="projection"><h3>Projection / visualization</h3><p>A lower-dimensional or visible view of richer internal state. Mapping latent values to color makes them observable without making the rendered image identical to the stored object.</p><div class="links"><a class="external-ref" href="https://en.wikipedia.org/wiki/Dimensionality_reduction">Dimensionality reduction · Wikipedia</a></div></article>
        <article class="glossary-card" id="tensor"><span id="tensor-pixel"></span><h3>Tensor pixel <small>· project usage</small></h3><p>A pixel whose internal state has explicit array axes, such as a 4×4 latent matrix. The factorization matters only when operations preserve or exploit it.</p><div class="links"><a class="internal-ref" href="{{ '/experiment/primitive-benchmark/' | relative_url }}">Primitive benchmark</a><a class="external-ref" href="https://en.wikipedia.org/wiki/Tensor">Tensor · Wikipedia</a></div></article>
        <article class="glossary-card" id="micro-transformer"><h3>Internal-token / micro-transformer pixel <small>· project usage</small></h3><p>Several latent tokens occupy one outer address and self-attention mixes them. A field Transformer instead attends between outer addresses.</p><div class="links"><a class="internal-ref" href="{{ '/experiment/interpretation/' | relative_url }}">Pixel interpretations</a><a class="external-ref" href="https://arxiv.org/abs/2103.00112">Transformer in Transformer</a></div></article>
        <article class="glossary-card" id="cell-state"><h3>Cell / pixel state</h3><p>The complete numerical state associated with one spatial address at one moment. Depending on the experiment this may be a scalar, vector, tensor, token set, memory state or nested field.</p></article>

        <article class="glossary-card" id="subfield"><h3>Subfield pixel</h3><p>A pixel interpreted as a smaller field. An outer grid can therefore become a field of fields, with computation occurring both inside each subfield and between outer addresses.</p></article>
        <article class="glossary-card" id="multiresolution"><h3>Multiresolution / recursive field</h3><p>A representation that operates at several scales such as cell, region and field. “Recursive” becomes stronger when the same kind of computational object or update rule is reused across scales.</p></article>
      </div>
    </section>

    <section class="library-map-row glossary-family" id="glossary-compute">
      <div class="library-map-label"><small>02</small><h2>Computation & learning</h2></div>
      <div class="glossary-card-grid">
        <article class="glossary-card" id="nca"><h3>Neural Cellular Automaton (NCA)</h3><p>A differentiable cellular system with vector-valued cells and a learned local update rule applied recurrently.</p><div class="links"><a class="external-ref" href="https://distill.pub/2020/growing-ca/">Growing NCA · Distill</a><a class="external-ref" href="https://www.scholarpedia.org/article/Cellular_automata">Cellular automata · Scholarpedia</a></div></article>
        <article class="glossary-card" id="recurrence"><h3>Recurrence</h3><p>Reusing state through time so a new state depends on previous state. Recurrence can propagate information, preserve memory, or allocate iterative computation.</p><div class="links"><a class="external-ref" href="https://www.scholarpedia.org/article/Recurrent_neural_networks">Recurrent neural networks · Scholarpedia</a></div></article>
        <article class="glossary-card" id="attention"><h3>Attention</h3><p>A weighted interaction mechanism in which queries determine how strongly keys and values contribute to an update. It may act inside one pixel or between pixels.</p><div class="links"><a class="external-ref" href="https://arxiv.org/abs/1706.03762">Attention Is All You Need</a></div></article>
        <article class="glossary-card" id="message-passing"><h3>Message passing</h3><p>A graph computation in which nodes aggregate information from connected neighbors and update their state. A regular pixel grid is one possible graph.</p><div class="links"><a class="external-ref" href="https://distill.pub/2021/gnn-intro/">GNN introduction · Distill</a></div></article>
        <article class="glossary-card" id="ca"><h3>Cellular automaton (CA)</h3><p>A grid of cells updated from local neighborhood rules. Classical CA rules are typically fixed; neural cellular automata make the rule differentiable and learnable.</p></article>
        <article class="glossary-card" id="convolution"><h3>Convolution / local kernel</h3><p>A weight-shared operation that combines information from a local neighborhood. A 3×3 convolution is one natural learnable communication rule on a 2D field.</p></article>
        <article class="glossary-card" id="inductive-bias"><h3>Inductive bias</h3><p>An architectural preference that makes some solutions easier for a model to learn. Examples here include locality, stable position, tensor factorization, weight sharing, hierarchy or internal attention.</p></article>
        <article class="glossary-card" id="mpf"><h3>Multidimensional pixel field (MPF)</h3><p>A set of addresses where each location holds a computational object. A display maps that object to a visible color.</p></article>
        <article class="glossary-card" id="weight-space"><h3>Weight space</h3><p>The possible parameter settings of a neural network. Changing an input can change activations while the network stays at the same point in weight space.</p></article>
        <article class="glossary-card" id="asynchronous"><h3>Asynchronous update</h3><p>An update that can occur without waiting for every other cell to finish a common step. Update order can affect the result.</p></article>
        <article class="glossary-card" id="actor"><h3>Actor</h3><p>An object that receives messages and determines how to respond. Two actors can process the same message in different ways.</p></article>
      </div>
    </section>

    <section class="library-map-row glossary-family" id="glossary-memory">
      <div class="library-map-label"><small>03</small><h2>Memory & coding</h2></div>
      <div class="glossary-card-grid">
        <article class="glossary-card" id="hopfield"><h3>Hopfield memory</h3><p>A recurrent content-addressable memory with attractor dynamics. Stored patterns determine a weight matrix and updates move state toward fixed points.</p><div class="links"><a class="internal-ref" href="{{ '/experiment/memory/' | relative_url }}">Associative memory</a><a class="external-ref" href="https://www.pnas.org/doi/10.1073/pnas.79.8.2554">Hopfield 1982</a></div></article>
        <article class="glossary-card" id="hamming"><h3>Hamming(7,4)</h3><p>A block error-correcting code that maps four source bits to seven transmitted bits and corrects any single-bit error within one codeword.</p><div class="links"><a class="internal-ref" href="{{ '/experiment/reliability/' | relative_url }}">Error correction</a><a class="external-ref" href="https://doi.org/10.1002/j.1538-7305.1950.tb00463.x">Hamming 1950</a></div></article>
        <article class="glossary-card" id="hdc"><h3>Hyperdimensional Computing / VSA</h3><p>High-dimensional distributed representations with operations such as binding, bundling, permutation, and similarity retrieval. Expansion is derived state, not new source information.</p><div class="links"><a class="internal-ref" href="{{ '/experiment/hypervector/' | relative_url }}">Hypervector field</a><a class="external-ref" href="https://arxiv.org/abs/2111.06077">HDC survey</a></div></article>
        <article class="glossary-card" id="vq"><h3>Vector quantization</h3><p>Replacing a continuous vector with the index of a codebook entry. Rate accounting includes indices, codebooks, metadata, and residual information required for reconstruction.</p><div class="links"><a class="external-ref" href="https://en.wikipedia.org/wiki/Vector_quantization">Vector quantization · Wikipedia</a><a class="external-ref" href="https://arxiv.org/abs/1711.00937">VQ-VAE</a></div></article>
        <article class="glossary-card" id="rate-utility"><h3>Rate–utility <small>· project evaluation usage</small></h3><p>Useful task performance obtained for a declared number of stored or transmitted bits. Rate–distortion uses reconstruction distortion rather than task utility.</p><div class="links"><a class="internal-ref" href="{{ '/research/07-memory-compression/' | relative_url }}">Memory & compression</a><a class="external-ref" href="https://en.wikipedia.org/wiki/Rate%E2%80%93distortion_theory">Rate–distortion theory · Wikipedia</a></div></article>
        <article class="glossary-card" id="memory-object"><h3>Memory object</h3><p>A pixel or field whose state contains components designed to persist, such as fast activity plus slower memory. A real memory experiment must test retention after the original input is removed.</p></article>
        <article class="glossary-card" id="hyperdimensional"><h3>Hyperdimensional representation</h3><p>A very high-dimensional distributed representation. “Hyperdimensional” concerns dimensionality; it does not mean hyperbolic geometry or an extra physical dimension.</p></article>
        <article class="glossary-card" id="vsa"><h3>Vector-Symbolic Architecture / HDC</h3><p>Methods that encode structured information in high-dimensional vectors and use algebraic operations such as binding and superposition for composition and retrieval.</p></article>
        <article class="glossary-card" id="attractor"><h3>Attractor</h3><p>A state or set of states that a dynamical system tends to approach. Recurrent pixel or field systems may learn attractor-like behavior for memory or self-repair.</p></article>
      </div>
    </section>

    <section class="library-map-row glossary-family" id="glossary-color">
      <div class="library-map-label"><small>04</small><h2>Color & light</h2></div>
      <div class="glossary-card-grid">
        <article class="glossary-card" id="rgb888"><h3>RGB888</h3><p>Three stored 8-bit channels: red, green, and blue. One direct RGB888 pixel contains 24 raw channel bits before other metadata or alpha.</p><div class="links"><a class="internal-ref" href="{{ '/experiment/color-carrier/' | relative_url }}">Color carrier</a><a class="external-ref" href="https://en.wikipedia.org/wiki/RGB_color_model">RGB color model · Wikipedia</a><a class="external-ref" href="https://www.w3.org/TR/css-color-4/">CSS Color 4</a></div></article>
        <article class="glossary-card" id="indexed-color"><h3>Indexed color</h3><p>A small integer at each pixel selects a color from a palette. The index cost and the palette or shared decoder must be counted separately.</p><div class="links"><a class="external-ref" href="https://en.wikipedia.org/wiki/Indexed_color">Indexed color · Wikipedia</a></div></article>
        <article class="glossary-card" id="colorimetry"><h3>Colorimetry</h3><p>Quantitative description of perceived color under standardized observers and viewing assumptions, commonly using CIE tristimulus values and derived color spaces.</p><div class="links"><a class="internal-ref" href="{{ '/research/11-color-light-state/' | relative_url }}">Color & light</a><a class="external-ref" href="https://www.cie.co.at/publications/colorimetry-4th-edition">CIE Colorimetry</a></div></article>
        <article class="glossary-card" id="luminance"><h3>Luminance</h3><p>A photometric quantity describing luminous intensity per projected area in a direction. It is not interchangeable with generic brightness or radiometric power.</p><div class="links"><a class="external-ref" href="https://en.wikipedia.org/wiki/Luminance">Luminance · Wikipedia</a><a class="external-ref" href="https://www.cie.co.at/e-ilv">CIE e-ILV</a></div></article>
        <article class="glossary-card" id="radiance"><h3>Radiance</h3><p>A radiometric quantity describing radiant power per projected area per solid angle. Ordinary RGB values do not uniquely determine radiance or a source spectrum.</p><div class="links"><a class="external-ref" href="https://en.wikipedia.org/wiki/Radiance">Radiance · Wikipedia</a><a class="external-ref" href="https://www.cie.co.at/e-ilv">CIE e-ILV</a></div></article>
        <article class="glossary-card" id="metamerism"><h3>Metamerism</h3><p>Different spectral power distributions can produce the same colorimetric match under specified conditions. Therefore one RGB or XYZ color does not uniquely determine a spectrum.</p><div class="links"><a class="external-ref" href="https://en.wikipedia.org/wiki/Metamerism_(color)">Metamerism · Wikipedia</a><a class="external-ref" href="https://www.cie.co.at/publications/colorimetry-4th-edition">CIE Colorimetry</a></div></article>
      </div>
    </section>

    <section class="library-map-row glossary-family" id="glossary-geometry">
      <div class="library-map-label"><small>05</small><h2>Geometry & hierarchy</h2></div>
      <div class="glossary-card-grid">
        <article class="glossary-card" id="hyperbolic"><h3>Hyperbolic geometry</h3><p>A negatively curved geometry that can represent branching hierarchies efficiently. Curvature is separate from dimensionality and from HDC.</p><div class="links"><a class="external-ref" href="https://en.wikipedia.org/wiki/Hyperbolic_geometry">Hyperbolic geometry · Wikipedia</a><a class="external-ref" href="https://arxiv.org/abs/1705.08039">Poincaré Embeddings</a></div></article>
        <article class="glossary-card" id="recursive-field"><h3>Recursive field <small>· project definition</small></h3><p>A field in which an address can contain another active field and a common interface or operator is reused across levels. Ordinary pooling alone is not recursion.</p><div class="links"><a class="internal-ref" href="{{ '/research/03-concepts-to-explore/' | relative_url }}">Open mechanisms</a><a class="external-ref" href="https://en.wikipedia.org/wiki/Recursion_(computer_science)">Recursion · Wikipedia</a></div></article>
        <article class="glossary-card" id="semantic-album"><h3>Semantic Album <small>· project definition</small></h3><p>A higher-order memory proposal in which persistent fields become addressable objects that can be retrieved, compared, updated, combined, or consolidated.</p><div class="links"><a class="internal-ref" href="{{ '/research/07-memory-compression/' | relative_url }}">Memory & compression</a></div></article>
        <article class="glossary-card" id="embedding"><h3>Embedding</h3><p>A learned numerical representation in which objects or concepts are represented as vectors. Similarity is often reflected by distance or direction in the representation space.</p></article>
        <article class="glossary-card" id="latent"><h3>Latent representation</h3><p>An internal representation learned by a model rather than a directly observed variable. A computational pixel can contain latent state even when only a small projection is visible.</p></article>
        <article class="glossary-card" id="topology"><h3>Topology / neighborhood structure</h3><p>Which locations are treated as neighbors and how connectivity is preserved. For a pixel field this can be a fixed spatial lattice or an explicit graph of communication edges.</p></article>
        <article class="glossary-card" id="som"><h3>Self-Organizing Map (SOM)</h3><p>A classic method that places learned prototypes on an ordered, usually 2D, grid so nearby nodes tend to represent nearby parts of a high-dimensional data distribution.</p></article>
      </div>
    </section>

    <section class="library-map-row glossary-family" id="glossary-evaluation">
      <div class="library-map-label"><small>06</small><h2>Evaluation</h2></div>
      <div class="glossary-card-grid">
        <article class="glossary-card" id="shortcut"><h3>Shortcut</h3><p>A decision rule that exploits a regularity of the sample without using the intended evidence. An edge-distance rule can guess a relation using one marker.</p><div class="links"><a class="internal-ref" href="{{ '/research/14-evidence/' | relative_url }}">Marker audit</a><a class="external-ref" href="https://arxiv.org/abs/2004.07780">Geirhos et al.</a></div></article>
        <article class="glossary-card" id="swap-consistency"><h3>Swap consistency</h3><p>The fraction of ordered pairs for which exchanging A and B inverts the predicted direction. A model can invert two wrong answers consistently.</p><div class="links"><a class="internal-ref" href="{{ '/research/14-evidence/' | relative_url }}">Both orders correct</a></div></article>
        <article class="glossary-card" id="weight-space-programming"><h3>Weight-space programming</h3><p>Constructing or editing parameters that define a model’s behavior. A state edit changes an input to the rule. A weight edit can change the rule itself.</p><div class="links"><a class="internal-ref" href="{{ '/research/06-learning-and-training/' | relative_url }}">Parameter controls</a></div></article>

        <article class="glossary-card" id="ablation"><h3>Ablation</h3><p>A controlled intervention that removes or alters one mechanism while leaving the rest of the system as unchanged as possible.</p><div class="links"><a class="internal-ref" href="{{ '/research/02-experiment-protocol/' | relative_url }}">Experimental method</a></div></article>
        <article class="glossary-card" id="ood"><h3>OOD / out-of-distribution</h3><p>Evaluation on cases that systematically differ from training, such as longer distances, larger grids, deeper relation chains, or unseen environments.</p><div class="links"><a class="internal-ref" href="{{ '/research/02-experiment-protocol/' | relative_url }}">Experimental method</a><a class="external-ref" href="https://en.wikipedia.org/wiki/Out-of-distribution_detection">OOD detection · Wikipedia</a></div></article>
      </div>
    </section>
  </div>
</div>
