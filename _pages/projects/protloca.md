---
permalink: /blogs/protloca/
title: "Detecting Structural Homology on Geometry Alone"
layout: default
project: protloca
section: overview
lang: en
alt_url: /zh/blogs/protloca/
author_profile: true
redirect_from:
- /projects/protloca/
- /pub/protloca/
- /project/protloca/
description: 'Amino-acid identity is not free information in structural alignment. ProtLOCA drops sequence-type embeddings altogether—relying strictly on roto-equivariant backbone geometry to recover both global folds and local functional motifs.'
---

<header class="project-hero">
  <p class="project-kicker">IEEE BIBM 2024 · Structural Representation · Homology Detection</p>
  <h1>Detecting Structural Homology on Geometry Alone</h1>
  <p class="project-lede">
    Amino-acid identity is not "free" information in structural alignment. ProtLOCA drops sequence-type embeddings altogether—relying strictly on roto-equivariant backbone geometry to recover both global folds and local functional motifs.
  </p>
  <p class="project-authors">
    Yang Tan, Lirong Zheng, Bozitao Zhong, Liang Hong, Bingxin Zhou
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://doi.org/10.1109/BIBM62325.2024.10822035" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://arxiv.org/abs/2406.19755" target="_blank" rel="noopener noreferrer">arXiv</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/tyang816/ProtLOCA" target="_blank" rel="noopener noreferrer">Code</a>
  </div>
</header>

<p>
  In protein representation learning, adding amino-acid identity to a structural encoder is usually treated as a harmless default. For structural homology detection, however, sequence similarity and structural similarity diverge in both directions: proteins whose sequences have drifted far apart can preserve the same fold, while proteins with closely related sequences can adopt distinct conformations.
</p>
<p>
  When a homology model sees amino-acid types during matching, sequence identity can quietly dominate the representation and bias retrieval away from true geometric equivalence. ProtLOCA, presented at IEEE BIBM 2024, directly tests a focused question: when the task is structural homology, does embedding sequence information always lead to better performance?
</p>

<section class="project-section">
  <h2>Pure Backbone Geometry, Without Sequence-Type Bias</h2>
  <p>
    To prevent sequence identity from overriding structural matching, ProtLOCA removes amino-acid type embeddings entirely and represents each protein strictly through its backbone neighborhoods. The encoder is built to be roto-equivariant: rotating a 3D structure rotates its learned representation identically, keeping geometric matches invariant to spatial orientation.
  </p>
  <p>
    We evaluate this geometry-only representation across two distinct homology regimes—each answering a fundamentally different biological question and evaluated on its own terms rather than conflated into a single score:
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>Evaluation Regime</th>
          <th>Benchmark / Target</th>
          <th>Biological Question</th>
          <th>Why Geometry Alone Matters</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Global matching</td>
          <td>Held-out CATH-aligns</td>
          <td>"Do these two domains share the same fold?"</td>
          <td>Recovers structurally consistent domain pairs faster and more accurately than common sequence and structure baselines.</td>
        </tr>
        <tr>
          <td>Local pairing</td>
          <td>Proteins with distinct overall folds sharing a functional segment (e.g., a DNA-binding motif)</td>
          <td>"Where is the shared functional piece at residue resolution?"</td>
          <td>Global superposition tools like TM-align (and whole-chain TM-score) optimize end-to-end overlap and can miss conserved local motifs embedded inside divergent folds.</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p>
    Across both global domain retrieval and local residue-level correspondence, pure backbone geometry holds up without amino-acid type embeddings—showing that for structural homology, injecting sequence information does not automatically improve performance.
  </p>
</section>

<section class="project-section">
  <h2>Modality Choices Are Task-Dependent</h2>
  <p>
    ProtLOCA's takeaway is not that sequence information lacks value across protein modeling, but that adding another modality should follow the task rather than habit. Folding models and mutation-effect predictors legitimately depend on amino-acid identity as primary signal, because residue chemistry drives their target objectives. Structural homology matching asks a different question—one where isolating geometry avoids sequence bias, letting global fold recovery and local motif correspondence stay faithful to 3D shape.
  </p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>If you use ProtLOCA, please cite:</p>
  <div class="project-cite">
<pre><code>@inproceedings{tan2024protloca,
  title={Protein representation learning with sequence information embedding: Does it always lead to a better performance?},
  author={Tan, Yang and Zheng, Lirong and Zhong, Bozitao and Hong, Liang and Zhou, Bingxin},
  booktitle={2024 IEEE International Conference on Bioinformatics and Biomedicine (BIBM)},
  pages={233--239},
  year={2024},
  organization={IEEE}
}</code></pre>
  </div>
</section>
