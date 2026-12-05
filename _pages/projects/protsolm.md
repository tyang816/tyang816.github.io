---
permalink: /blogs/protsolm/
title: "Disentangling Sequence, Fold, and Chemistry in Protein Solubility Prediction"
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
description: 'ProtSolM combines sequence context, ProtSSN structural encodings, and an explicit physicochemical feature vector—predicting solubility before expression while keeping structural confidence (pLDDT) visible and auditable.'
---

<header class="project-hero">
  <p class="project-kicker">IEEE BIBM 2024 · Multimodal · Solubility</p>
  <h1>Disentangling Sequence, Fold, and Chemistry in Protein Solubility Prediction</h1>
  <p class="project-lede">
    ProtSolM combines sequence context, ProtSSN structural encodings, and an explicit physicochemical feature vector—predicting solubility before expression while keeping structural confidence (pLDDT) visible and auditable.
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

<p>
  Whether a protein stays in solution is never governed by a single signal. Solubility shifts simultaneously with net charge, hydrophobicity, solvent-exposed surface area, and whether the folded conformation itself is well-formed. Sequence-only models miss surface geometry and fold quality altogether; meanwhile, folding everything into a single opaque pretrained embedding blurs which physical factor actually moved the prediction.
</p>
<p>
  ProtSolM, presented at IEEE BIBM 2024, predicts solubility ahead of expression, purification, and formulation by keeping these signals structurally separate. Instead of collapsing everything into one black-box representation, it fuses three distinct views—so even when one modality is noisy, the remaining two can carry the decision, and the contribution of each signal remains interpretable.
</p>

<section class="project-section">
  <h2>Three Views and a Reproducible Pipeline</h2>
  <p>
    ProtSolM feeds sequence, learned 3D structure, and explicit biophysical descriptors into a multimodal fusion head. Evaluation is conducted on PDBSol alongside an ExternalTest hold-out split, with ESMFold predicted structures for both benchmarks hosted on <a href="https://huggingface.co/datasets/tyang816/ProtSolM_ESMFold_PDB" target="_blank" rel="noopener noreferrer">Hugging Face</a>. Custom datasets (a PDB structure paired with a CSV table) run through the exact same three-script pipeline:
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>Modality / Stage</th>
          <th>Components &amp; Entry Points</th>
          <th>Role in ProtSolM</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Sequence view</td>
          <td>Residue-level chain context</td>
          <td>Captures evolutionary and sequential patterns along the polypeptide</td>
        </tr>
        <tr>
          <td>Structure view</td>
          <td><a href="{{ '/blogs/protssn/' | relative_url }}">ProtSSN</a> encoding (fine-tuned from <code>k20_h512</code> by default)</td>
          <td>Encodes local 3D geometric context around each residue</td>
        </tr>
        <tr>
          <td>Explicit chemistry &amp; fold-quality view</td>
          <td>Composition, GRAVY, secondary-structure composition, hydrogen bonds, exposed-residue fraction, pLDDT, and related descriptors</td>
          <td>Keeps biophysical properties and fold confidence directly measurable outside black-box embeddings</td>
        </tr>
        <tr>
          <td>Workflow scripts</td>
          <td><code>get_feature.py</code> → <code>run_ft.py</code> → <code>eval.py</code></td>
          <td>Runs feature extraction, fine-tuning, and evaluation on PDBSol, ExternalTest, or custom PDB/CSV inputs</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p>
    When applying the pipeline to custom proteins, the input structure and experimental label must correspond to the exact same sequence so structural encodings and explicit descriptors stay aligned with the target assay.
  </p>
</section>

<section class="project-section">
  <h2>Keeping Fold Confidence Visible</h2>
  <p>
    The core experimental comparison pits sequence-only baselines against the full multimodal fusion of sequence, 3D fold, and explicit chemistry (with full numerical gains reported in the IEEE BIBM 2024 result tables).
  </p>
  <p>
    Just as important as the benchmark comparison is attribution clarity. Because pLDDT measures the confidence of a predicted fold rather than a direct chemical property, a solubility model can implicitly lean on "this predicted fold looks reliable"—a signal that correlates with solubility on certain datasets. Keeping pLDDT inside the explicit feature vector—separate from amino-acid composition and GRAVY—exposes that dependence directly, letting researchers verify whether a prediction is driven by surface chemistry or by fold confidence.
  </p>
</section>

<section class="project-section">
  <h2>Extending the Three-View Split</h2>
  <p>
    Treating protein property prediction as three explicit questions—what is in the sequence, what does the fold look like, and how confident is that fold—gives multimodal models a cleaner diagnostic contract. Beyond solubility, the same three-view framing extends naturally to other expression- and manufacturability-related properties where sequence, structure, and fold reliability interact.
  </p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>If you use ProtSolM, please cite:</p>
  <div class="project-cite">
<pre><code>@inproceedings{tan2024protsolm,
  title={Protsolm: Protein solubility prediction with multi-modal features},
  author={Tan, Yang and Zheng, Jia and Hong, Liang and Zhou, Bingxin},
  booktitle={2024 IEEE International Conference on Bioinformatics and Biomedicine (BIBM)},
  pages={223--232},
  year={2024},
  organization={IEEE}
}</code></pre>
  </div>
</section>
