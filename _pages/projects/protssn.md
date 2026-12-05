---
permalink: /blogs/protssn/
title: "Predicting Bioactivity and Thermostability Without Alignments"
layout: default
project: protssn
section: overview
lang: en
alt_url: /zh/blogs/protssn/
author_profile: true
mathjax: true
redirect_from:
- /projects/protssn/
- /pub/protssn/
- /project/protssn/
description: 'ProtSSN couples ESM2 sequence semantics with equivariant 3D geometry to score mutations strictly MSA-free—reaching ~0.449 Spearman on ProteinGym v1.0 (December 2023 nine-model snapshot) as soon as a structure is in hand.'
---

<header class="project-hero">
  <p class="project-kicker">eLife 2025 · Sequence–Structure · Zero-Shot</p>
  <h1>Predicting Bioactivity and Thermostability Without Alignments</h1>
  <p class="project-lede">
    ProtSSN couples ESM2 sequence semantics with equivariant 3D geometry to score mutations strictly MSA-free—reaching ~0.449 Spearman on ProteinGym v1.0 (December 2023 nine-model snapshot) as soon as a structure is in hand.
  </p>
  <p class="project-authors">
    Yang Tan, Bingxin Zhou, Lirong Zheng, Guisheng Fan, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://elifesciences.org/articles/98033" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/ProtSSN" target="_blank" rel="noopener noreferrer">Code</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/tyang816/ProtSSN" target="_blank" rel="noopener noreferrer">Models</a>
    <a class="project-btn project-btn--ghost" href="{{ '/blogs/protssn/leaderboard/' | relative_url }}">Leaderboard</a>
    <a class="project-btn project-btn--ghost" href="https://proteingym.org/benchmarks" target="_blank" rel="noopener noreferrer">ProteinGym</a>
  </div>
</header>

<p>
  Many zero-shot mutation scorers are, at their core, alignment statistics: if an amino acid rarely appears at a given site across a homologous family, its score drops. That assumption works well for deeply sampled families, but breaks down for orphan proteins, engineered scaffolds, or fast-turnaround screens where no deep multiple sequence alignment (MSA) exists. When alignment depth gates the entire workflow, directed evolution stalls before it starts.
</p>
<p>
  ProtSSN asks a direct question: if a model never looks at an alignment, can semantic sequence context and local 3D geometry alone rank bioactivity and thermostability? ProtSSN pairs ESM2 for sequence semantics with an equivariant graph neural network (EGNN) operating on a local $C_\alpha$ structural graph. Trained via amino-acid denoising on CATH domains, the model learns to recover masked residue identities jointly from sequence context and 3D spatial neighbors. Once a wild-type structure is available, single-site mutations can be ranked immediately without waiting for homology searches to finish.
</p>

<section class="project-section">
  <h2>Checkpoints and Inference Pipeline</h2>
  <p>
    ProtSSN releases nine pretrained checkpoints on <a href="https://huggingface.co/tyang816/ProtSSN" target="_blank" rel="noopener noreferrer">Hugging Face</a> spanning three neighborhood sizes ($k \in \{10, 20, 30\}$) and three hidden dimensions ($h \in \{512, 768, 1280\}$), with <code>k20_h512</code> serving as the single-model default. Given a wild-type PDB structure and a mutant table, the model scores each variant via a log-likelihood ratio:
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>Component</th>
          <th>Entry Point / Asset</th>
          <th>Role in the Pipeline</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Pretrained weights</td>
          <td>9 checkpoints on Hugging Face ($k = 10/20/30 \times h = 512/768/1280$)</td>
          <td>Default single model is <code>k20_h512</code></td>
        </tr>
        <tr>
          <td>Library generation</td>
          <td><code>src/build_sav.py</code></td>
          <td>Enumerates all single-site substitutions when no experimental table is provided</td>
        </tr>
        <tr>
          <td>Single-model scoring</td>
          <td><code>zeroshot_predict.py</code></td>
          <td>Computes zero-shot log-likelihood ratios from a wild-type PDB and mutant table</td>
        </tr>
        <tr>
          <td>Ensemble scoring</td>
          <td><code>zeroshot_predict.py --use_ensemble</code></td>
          <td>Aggregates predictions across all nine checkpoints</td>
        </tr>
      </tbody>
    </table>
  </div>
  <figure class="project-figure">
    <img src="{{ '/images/papers/protssn.png' | relative_url }}" alt="ProtSSN overview" loading="lazy">
    <figcaption>ProtSSN overview. ProtSSN couples an ESM2 sequence encoder with an EGNN structural adapter on local $C_\alpha$ graphs for end-to-end, alignment-free zero-shot fitness prediction.</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>Benchmarks and Real-World Reuse</h2>
  <p>
    In the December 2023 README snapshot, the nine-model ProtSSN ensemble reaches approximately 0.449 Spearman on <a href="https://proteingym.org/benchmarks" target="_blank" rel="noopener noreferrer">ProteinGym</a> v1.0 without using any MSA. Beyond deep mutational scanning assays, thermostability was evaluated separately on $\Delta T_m$ and $\Delta\Delta G$ benchmarks (reported in full in the eLife paper, distinct from the ProteinGym DMS ensemble snapshot).
  </p>
  <p>
    Because inference depends only on a structure and runs out of the box without alignment preprocessing, the same pretrained checkpoints have carried directly into downstream workflows—including monomer redesign in CytoTape, small-assay scoring in VenusMutHub, and alignment-free routing inside <a href="{{ '/blogs/venusfactory2/' | relative_url }}">VenusFactory2</a>.
  </p>
</section>

<section class="project-section">
  <h2>Where ProtSSN Fits in the Model Family</h2>
  <p>
    ProtSSN's alignment-free performance and <a href="{{ '/blogs/venusrem/' | relative_url }}">VenusREM</a>'s retrieval-driven gains are complementary rather than competing results: local geometry alone already ranks mutations competitively, and adding a deep evolutionary alignment pushes performance further when homology data is available. Across the Venus / Prot* stack, model choice maps cleanly to what inputs you have:
  </p>
  <ul>
    <li><strong>Structure available, no deep alignment</strong> → ProtSSN (local $C_\alpha$ geometric adapter, strictly MSA-free).</li>
    <li><strong>Structure discretized as tokens inside a full transformer</strong> → <a href="{{ '/blogs/prosst/' | relative_url }}">ProSST</a> (joint sequence–structure tokenization).</li>
    <li><strong>Deep homologous alignment available</strong> → VenusREM (fuses retrieved MSA context directly into zero-shot scores).</li>
  </ul>
  <p>
    In practice, this turns mutation screening into a two-speed workflow: an early design round can rank candidates immediately from structure using ProtSSN, and hand off to retrieval-enhanced scoring once a deep alignment arrives.
  </p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>
    Tan et al. Semantical and geometrical protein encoding toward enhanced bioactivity and thermostability. <em>eLife</em> 2025;13:RP98033. <a href="https://doi.org/10.7554/eLife.98033" target="_blank" rel="noopener noreferrer">doi: 10.7554/eLife.98033</a>.
  </p>
  <div class="project-cite">
<pre><code>@article{tan2025protssn,
  article_type = {journal},
  title = {Semantical and geometrical protein encoding toward enhanced bioactivity and thermostability},
  author = {Tan, Yang and Zhou, Bingxin and Zheng, Lirong and Fan, Guisheng and Hong, Liang},
  editor = {Koo, Peter and Cui, Qiang},
  volume = 13,
  year = 2025,
  month = {may},
  pub_date = {2025-05-02},
  pages = {RP98033},
  citation = {eLife 2025;13:RP98033},
  doi = {10.7554/eLife.98033},
  url = {https://doi.org/10.7554/eLife.98033},
  journal = {eLife},
  issn = {2050-084X},
  publisher = {eLife Sciences Publications, Ltd},
}</code></pre>
  </div>
</section>
