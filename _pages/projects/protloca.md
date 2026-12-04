---
permalink: /blogs/protloca/
title: "Homology detection held up on structure alone"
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
description: 'ProtLOCA: structure-only local geometry alignment for protein homology
  detection (IEEE BIBM 2024).'
---

<header class="project-hero">
  <p class="project-kicker">IEEE BIBM 2024</p>
  <h1>Homology detection held up on structure alone</h1>
  <p class="project-lede">
    Amino-acid type is usually treated as free information in a structure model. On alignment it is not free: dissimilar sequences share folds, and similar sequences diverge. ProtLOCA leaves the type embedding out.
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

<section class="project-section" id="story">
  <h2>Background</h2>
<p>When people search for homology, it is easy to treat sequence likeness as structure likeness. The two come apart in both directions. Proteins whose sequences have drifted far can share a fold. Proteins with similar sequences can walk apart in structure.</p>
  <h2>Why this way</h2>
<p>If the match can see the amino-acid type, it gets pulled toward sequence identity. ProtLOCA leaves the type embedding out and uses backbone neighborhoods. The network is roto-equivariant: rotate the structure and the representation rotates with it, and the match remains.</p>
  <h2>The pain, and why it matters</h2>
<p>The pain is that a sequence embedding can take over an alignment task. The point is a specific question: when the job is structural homology, does embedding sequence information always help.</p>
  <h2>What was done</h2>
<p>There are two tests. Global matching on CATH asks whether structurally consistent domain pairs are recovered faster and more accurately than common sequence and structure baselines, on held-out CATH-aligns. Local pairing asks for residue-level correspondence between proteins that differ in overall fold and share a functional piece, such as a DNA-binding motif. TM-align scores the global superposition and can miss that piece.</p>

  <h2>What came of it</h2>
<p>On both tests, geometry alone did the matching. The paper’s title states the question: does embedding sequence information always lead to a better result. For structural homology, here, it does not.</p>
  <h2>The analysis</h2>
<p>The global test answers “is this the same fold.” The local test answers “where is the shared piece.” The two numbers do not stand in for each other. Folding models and mutation models use amino-acid type as signal. That is their task. This experiment is about the match.</p>
  <h2>What to keep in view</h2>
<p>When you tell the result, say whether you mean global or local. A TM-score answers how well the whole chains superpose.</p>
  <h2>Where this points</h2>
<p>In representation learning, “add another modality” depends on the task. Homology detection can stay with geometry. Sequence remains a signal in other tasks, and you decide whether to add it when the task changes.</p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>If you use ProtLOCA, please cite:</p>
  <div class="project-cite">
{% raw %}<pre><code>@inproceedings{tan2024protloca,
  title={Protein representation learning with sequence information embedding: Does it always lead to a better performance?},
  author={Tan, Yang and Zheng, Lirong and Zhong, Bozitao and Hong, Liang and Zhou, Bingxin},
  booktitle={2024 IEEE International Conference on Bioinformatics and Biomedicine (BIBM)},
  pages={233--239},
  year={2024},
  organization={IEEE}
}</code></pre>{% endraw %}
  </div>
</section>
