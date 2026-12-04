---
permalink: /blogs/protsolm/
title: "Solubility was pulled from sequence, fold, and chemistry at once"
layout: default
project: protsolm
section: overview
lang: en
alt_url: /zh/blogs/protsolm/
author_profile: true
redirect_from:
- /projects/protsolm/
- /pub/protsolm/
- /project/protsolm/
description: 'ProtSolM: protein solubility prediction with multi-modal sequence, structure,
  and feature fusion (IEEE BIBM 2024).'
---

<header class="project-hero">
  <p class="project-kicker">IEEE BIBM 2024</p>
  <h1>Solubility was pulled from sequence, fold, and chemistry at once</h1>
  <p class="project-lede">
    Solubility moves with charge, hydrophobicity, exposed surface, and whether the predicted fold is confident. ProtSolM keeps those as separate inputs, so the fusion can still show which one moved the score.
  </p>
  <p class="project-authors">
    Yang Tan, Jia Zheng, Liang Hong, Bingxin Zhou
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://ieeexplore.ieee.org/document/10822310" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/tyang816/ProtSolM" target="_blank" rel="noopener noreferrer">Code</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/datasets/tyang816/ProtSolM_ESMFold_PDB" target="_blank" rel="noopener noreferrer">Dataset</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>Background</h2>
<p>Whether a protein stays in solution moves with several things at once: net charge, hydrophobicity, how much surface is exposed, and how confident the predicted fold is. Once a pretrained embedding stirs them into one vector, it is hard to see which one pushed the label.</p>
  <h2>Why this way</h2>
<p>Three views go in separately. Sequence is context along the chain. Structure is a ProtSSN encoding, fine-tuned from <code>k20_h512</code> by default. The third is a vector written out by hand: composition, GRAVY, secondary-structure composition, hydrogen bonds, exposed-residue fraction, pLDDT, and related terms. Each one can be wrong on its own, and the fusion can still use the other two.</p>
  <h2>The pain, and why it matters</h2>
<p>The pain is that solubility is a composite label. Sequence alone misses fold quality and surface. The point is a prediction, before expression, purification, and formulation, that keeps these factors apart, and that shows when the model is borrowing the confidence of the predicted structure.</p>
  <h2>What was done</h2>
<p>Evaluation is on PDBSol, with an ExternalTest hold-out. ESMFold structures for both are on Hugging Face. Features, fine-tuning, and evaluation are <code>get_feature.py</code>, <code>run_ft.py</code>, and <code>eval.py</code>. A custom PDB and CSV take the same three scripts.</p>

  <h2>What came of it</h2>
<p>The comparison the design sets up is sequence alone, against sequence plus fold plus this chemistry vector. The numerical gap against the sequence-only baseline is in the paper’s result table.</p>
  <h2>The analysis</h2>
<p>pLDDT is the confidence of this predicted structure. When it moves the score, the model is using “this fold looks reliable,” and on some sets that travels with solubility. Leaving it in the explicit vector keeps that dependence visible.</p>
  <h2>What to keep in view</h2>
<p>On your own data, the structure and the label have to belong to the same sequence. Separate the contribution of pLDDT from composition and GRAVY, and you can see which term the model is mainly using.</p>
  <h2>Where this points</h2>
<p>Property prediction can split “what is in the sequence,” “what the fold looks like,” and “how confident this fold is.” After solubility, other expression-related labels can be checked along the same three roads.</p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>If you use ProtSolM, please cite:</p>
  <div class="project-cite">
{% raw %}<pre><code>@inproceedings{tan2024protsolm,
  title={Protsolm: Protein solubility prediction with multi-modal features},
  author={Tan, Yang and Zheng, Jia and Hong, Liang and Zhou, Bingxin},
  booktitle={2024 IEEE International Conference on Bioinformatics and Biomedicine (BIBM)},
  pages={223--232},
  year={2024},
  organization={IEEE}
}</code></pre>{% endraw %}
  </div>
</section>
