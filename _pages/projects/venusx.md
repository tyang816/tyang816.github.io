---
permalink: /blogs/venusx/
title: "Separating Family Recognition from Fine-Grained Protein Function"
layout: default
project: venusx
section: overview
lang: en
alt_url: /zh/blogs/venusx/
author_profile: true
redirect_from:
- /projects/venusx/
- /pub/venusx/
- /project/venusx/
description: 'VenusX benchmarks protein function across residue, fragment, and pairwise scales—explicitly separating mixed-family recognition from cross-family generalization.'
---

<header class="project-hero">
  <p class="project-kicker">ICLR 2026</p>
  <h1>Separating Family Recognition from Fine-Grained Protein Function</h1>
  <p class="project-lede">
    A model can predict the right whole-protein label while missing the catalytic residues entirely. VenusX benchmarks protein function across residue, fragment, and pairwise scales—explicitly separating mixed-family recognition from cross-family generalization.
  </p>
  <p class="project-authors">
    Yang Tan, Wenrui Gou, Bozitao Zhong, Huiqun Yu, Liang Hong, Bingxin Zhou
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://openreview.net/forum?id=zcmL592XRG" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusX" target="_blank" rel="noopener noreferrer">Code</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/collections/AI4Protein/venusx-dataset" target="_blank" rel="noopener noreferrer">Dataset</a>
    <a class="project-btn project-btn--ghost" href="{{ '/blogs/venusx/leaderboard/' | relative_url }}">Leaderboard</a>
  </div>
</header>

<p>
  Standard protein function benchmarks typically assign a single label to an entire polypeptide chain. Under that setup, a model can score well simply by recognizing which homologous family a sequence belongs to—even while failing to pinpoint the catalytic residues driving the chemistry. Biologically, however, function rarely lives uniformly across a whole chain; it sits at specific active sites, conserved stretches, or local structural matches.
</p>
<p>
  When a benchmark collapses these distinct capabilities into a single headline average, family memorization masks poor local transfer. VenusX unpacks functional evaluation across granular biological scales and explicit generalization splits, attaching separate, interpretable measurements to family recognition, local transfer, and pairwise matching.
</p>

<section class="project-section">
  <h2>Three Biological Scales, Two Generalization Regimes</h2>
  <p>
    VenusX decomposes functional understanding along two axes: spatial granularity and family overlap.
  </p>
  <ul>
    <li><strong>Residue-level tasks</strong> test whether a model can localize exact biochemical features—active sites, binding sites, conserved sites, motifs, and domains.</li>
    <li><strong>Fragment-level tasks</strong> (MF50, the fragment multi-class split) evaluate what functional role a local sequence stretch performs.</li>
    <li><strong>Pairwise similarity tasks</strong> ask how closely two local fragments (F50) or full proteins (P50) correspond functionally, without requiring the model to name an explicit class label.</li>
  </ul>
  <p>
    Across these settings, dataset splits isolate whether the test protein's family was already seen during training: mixed-family splits share families between train and test, whereas cross-family splits hold test families strictly disjoint. Every dataset name encodes its exact task, annotation, and split directly—for example, <code>VenusX_Res_Act_MF50</code> denotes residue-level (Res), active-site (Act), mixed-family evaluation clustered at 50% fragment similarity. Annotations are curated primarily from InterPro, complemented by BioLiP and SAbDab for binding and epitope subsets, with full results published on the <a href="{{ '/blogs/venusx/leaderboard/' | relative_url }}">Leaderboard</a> page.
  </p>
  <figure class="project-figure">
    <img src="{{ '/images/papers/venusx.png' | relative_url }}" alt="The VenusX framework" loading="lazy">
    <figcaption>The VenusX framework. VenusX evaluates fine-grained functional understanding across residue-level localization, fragment-level multi-class classification, and pairwise similarity matching under both mixed-family and cross-family splits.</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>What the Splits Reveal About Model Families</h2>
  <p>
    Keeping generalization regimes separate exposes a sharp architectural divide that vanishes under pooled averages:
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>Evaluation Regime</th>
          <th>Leading Models</th>
          <th>What Drives Performance</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Mixed-family residue tasks</td>
          <td>Ankh, ESM2 (sequence models)</td>
          <td>When homologous families remain in the training set, sequence-based family recognition carries most of the signal.</td>
        </tr>
        <tr>
          <td>Cross-family residue tasks &amp; fragment MF50</td>
          <td>SaProt (structure-aware models)</td>
          <td>Once shared families are removed, structural context becomes essential for local functional transfer.</td>
        </tr>
        <tr>
          <td>F50 active-site matching</td>
          <td>ESM-IF, Foldseek (inverse folding &amp; structural alignment)</td>
          <td>Direct geometric and structural correspondence dominates when matching local catalytic environments across proteins.</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p>
    Because mixed-family and cross-family splits test fundamentally different capabilities, averaging them together erases this boundary. Reading the split directly from each dataset name—and comparing models strictly within the same column—prevents family memorization from being mistaken for local mechanistic transfer.
  </p>
</section>

<section class="project-section">
  <h2>Separate Rulers for Separate Capabilities</h2>
  <p>
    Progress in protein foundation models is easier to diagnose when "did the model recognize the family?" and "did it locate the residues performing the chemistry?" are reported on separate lines. VenusX provides the benchmark rulers to keep those capabilities distinct as architectures evolve.
  </p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>If you use VenusX, please cite:</p>
  <div class="project-cite">
{% raw %}<pre><code>@inproceedings{tan2026venusx,
   title={{VenusX}: Unlocking Fine-Grained Functional Understanding of Proteins},
   author={Yang Tan and Wenrui Gou and Bozitao Zhong and Huiqun Yu and Liang Hong and Bingxin Zhou},
   booktitle={The Fourteenth International Conference on Learning Representations},
   year={2026},
   url={https://openreview.net/forum?id=zcmL592XRG}
}</code></pre>{% endraw %}
  </div>
</section>
