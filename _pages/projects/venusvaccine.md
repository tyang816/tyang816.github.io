---
permalink: /blogs/venusvaccine/
title: "Ranking Protective Antigens Beyond Sequence Similarity"
layout: default
project: venusvaccine
section: overview
lang: en
alt_url: /zh/blogs/venusvaccine/
author_profile: true
redirect_from:
- /projects/venusvaccine/
- /pub/venusvaccine/
- /project/venusvaccine/
description: 'VenusVaccine fuses sequence encoders, 3D structural representations, and physicochemical descriptors through dual attention—maintaining dedicated checkpoints for bacterial, viral, and tumor antigens to prioritize candidates before animal studies.'
---

<header class="project-hero">
  <p class="project-kicker">ICLR 2025 · Multimodal · Antigen Selection</p>
  <h1>Ranking Protective Antigens Beyond Sequence Similarity</h1>
  <p class="project-lede">
    VenusVaccine fuses sequence encoders, 3D structural representations, and physicochemical descriptors through dual attention—maintaining dedicated checkpoints for bacterial, viral, and tumor antigens to prioritize candidates before animal studies.
  </p>
  <p class="project-authors">
    Song Li<sup>*</sup>, Yang Tan<sup>*</sup>, Song Ke, Liang Hong, Bingxin Zhou
    <br><span style="font-size:0.9em;">(* equal contribution)</span>
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://openreview.net/forum?id=hWmwL9gizZ" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusVaccine" target="_blank" rel="noopener noreferrer">Code</a>
  </div>
</header>

<p>
  Early vaccine antigen selection often starts with sequence identity to a known protective target. That shortcut misses the underlying immunology: two proteins can share high sequence similarity while presenting very different surfaces to the immune system. Protective immunity responds to exposed conformation and local surface chemistry rather than edit distance, so homology-based ranking routinely groups together candidates that behave nothing alike in vivo.
</p>
<p>
  VenusVaccine, presented at ICLR 2025, replaces sequence-similarity heuristics with a multimodal, class-specific ranking pipeline. Instead of judging antigens from primary sequence alone, it models sequence context alongside local backbone shape, 3D conformation, and amino-acid physicochemical properties—producing separate, domain-matched predictions for bacterial, viral, and tumor targets before experimental work begins.
</p>

<section class="project-section">
  <h2>Multimodal Inputs and Inference Pipeline</h2>
  <p>
    Every candidate starts from a PDB structure and passes through a two-step workflow—packaging structural, sequential, and physicochemical features into a single JSON before running dual-attention inference:
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>Stage / Stream</th>
          <th>Tooling / Components</th>
          <th>Role in the Model</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Feature extraction</td>
          <td><code>pdb2json.py</code> on a candidate PDB</td>
          <td>Consolidates amino-acid sequence, Foldseek secondary-structure sequence (backbone shape), ESM3 3D structure encoding, and E- / Z-descriptors into one JSON</td>
        </tr>
        <tr>
          <td>Sequence encoders</td>
          <td>ESM, BERT, and Ankh via adapters</td>
          <td>Extract complementary sequence-level representations</td>
        </tr>
        <tr>
          <td>Multimodal fusion</td>
          <td>Dual attention</td>
          <td>Integrates sequence, structural, and physicochemical streams jointly</td>
        </tr>
        <tr>
          <td>Inference</td>
          <td><code>infer.py -i input.json -t Bacteria|Virus|Tumor</code></td>
          <td>Outputs a binary classification label and a ranking probability for the selected antigen class</td>
        </tr>
      </tbody>
    </table>
  </div>
  <figure class="project-figure">
    <img src="{{ '/images/papers/venusvaccine.png' | relative_url }}" alt="VenusVaccine overview" loading="lazy">
    <figcaption>VenusVaccine overview. VenusVaccine classifies protective antigens via dual attention over sequence, structure, and physicochemical multimodal inputs.</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>Why Three Separate Checkpoints Matter</h2>
  <p>
    Rather than pooling all targets into a single generic classifier, VenusVaccine fits three independent checkpoints—one each for Bacteria, Virus, and Tumor antigens—reflecting the distinct immunological problems posed by each domain.
  </p>
  <p>
    Because each checkpoint is fit exclusively on its own target class, matching the <code>-t</code> flag to the actual biological question is critical: passing a tumor antigen through the viral weights silently shifts the task out of distribution. Full benchmark accuracy, baseline comparisons, and the labeling criteria defining protective antigens are reported in the ICLR 2025 paper tables.
  </p>
</section>

<section class="project-section">
  <h2>Prioritizing the Immunization Queue</h2>
  <p>
    VenusVaccine's output probabilities are built to order the preclinical queue—helping teams decide which plausible protective candidates merit experimental validation first—while actual protection remains established in immunization studies. Keeping surface conformation, physicochemical context, and pathogen-specific modeling side by side gives downstream experimental campaigns a cleaner shortlist to carry into animal testing.
  </p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>If you use VenusVaccine, please cite:</p>
  <div class="project-cite">
<pre><code>@inproceedings{li2025immunogenicity,
  title={Immunogenicity Prediction with Dual Attention Enables Vaccine Target Selection},
  author={Song Li and Yang Tan and Song Ke and Liang Hong and Bingxin Zhou},
  booktitle={The Thirteenth International Conference on Learning Representations},
  year={2025},
  url={https://openreview.net/forum?id=hWmwL9gizZ}
}</code></pre>
  </div>
</section>
