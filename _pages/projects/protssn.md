---
permalink: /blogs/protssn/
title: "Activity and stability were predicted outright, with no alignment"
layout: default
project: protssn
section: overview
lang: en
alt_url: /zh/blogs/protssn/
author_profile: true
redirect_from:
- /projects/protssn/
- /pub/protssn/
- /project/protssn/
description: 'ProtSSN: semantical and geometrical protein encoding toward enhanced
  bioactivity and thermostability (eLife 2025).'
---

<header class="project-hero">
  <p class="project-kicker">eLife 2025 · Sequence–structure · Zero-shot</p>
  <h1>Activity and stability were predicted outright, with no alignment</h1>
  <p class="project-lede">
    If the alignment were doing all the work, a model with no MSA would fall off. ProtSSN is that model. The December 2023 ensemble snapshot is about 0.449 Spearman on ProteinGym, MSA-free.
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

<section class="project-section" id="story">
  <h2>Background</h2>
<p>A lot of mutation scores are, at bottom, alignment statistics. If the family rarely shows that amino acid at the site, the score drops. For a protein with no deep alignment, or no time to build one, that road stops.</p>
  <h2>Why this way</h2>
<p>So the model is built to never look at an alignment, and the question is whether geometry alone can rank activity and thermostability. Sequence meaning comes from ESM2. Geometry comes from an EGNN on a local Cα graph. Training denoises amino-acid identity on CATH domains, so the network recovers the residue from sequence context and 3D neighbors together.</p>
  <h2>The pain, and why it matters</h2>
<p>The pain is that the depth of the alignment decides whether you can start. The point is that once a structure is in hand, single-site mutations can be ranked before a homology search finishes, which is what an early directed-evolution screen needs.</p>
  <h2>What was done</h2>
<p>Neighborhood size k is 10, 20, or 30, and hidden size is 512, 768, or 1280: nine checkpoints. The single-model default is <code>k20_h512</code>. Inference takes a wild-type PDB and a mutant table, and the score is a log-likelihood ratio. <code>zeroshot_predict.py</code> scores one model. <code>--use_ensemble</code> scores all nine. With no assay, <code>src/build_sav.py</code> builds the single-site library first. Weights are on <a href="https://huggingface.co/tyang816/ProtSSN" target="_blank" rel="noopener noreferrer">Hugging Face</a>.</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/protssn.png' | relative_url }}" alt="ProtSSN overview: sequence–structure fusion for zero-shot protein engineering">
  <figcaption>ProtSSN couples an ESM2 sequence encoder with an EGNN structural adapter for end-to-end zero-shot fitness prediction.</figcaption>
</figure>
  <h2>What came of it</h2>
<p>In the December 2023 README snapshot, the nine-model ensemble reaches about 0.449 Spearman on ProteinGym v1.0. That number has no MSA in it. Stability was also evaluated on DTm and DDG, with the tables in the paper. The same checkpoints later show up in CytoTape’s monomer redesign, in VenusMutHub’s small-assay scoring, and on VenusFactory2.</p>
  <h2>The analysis</h2>
<p>The 0.449 is the snapshot of all nine models scoring together. A single model starts from <code>k20_h512</code>. Geometry by itself already ranks mutations at a competitive level. When <a href="{{ '/blogs/venusrem/' | relative_url }}">VenusREM</a> adds a deep alignment back, the Substitution board moves further. The two facts stack: you can work with no alignment, and a deep alignment can still raise the score.</p>
  <h2>What to keep in view</h2>
<p>A structure and no deep alignment points to ProtSSN. Structure as tokens inside a full transformer points to <a href="{{ '/blogs/prosst/' | relative_url }}">ProSST</a>. A deep alignment you want inside the score points to VenusREM. Read DTm and DDG from the paper, apart from the 0.449 DMS ensemble snapshot.</p>
  <h2>Where this points</h2>
<p>Structure can be its own road to a mutation ranking, and the alignment is an addition that comes later. An early screen can follow geometry, and hand the score to a retrieval model once the alignment arrives.</p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>
    Tan et al. Semantical and geometrical protein encoding toward enhanced bioactivity and thermostability.
    <em>eLife</em> 2025;13:RP98033. <a href="https://doi.org/10.7554/eLife.98033" target="_blank" rel="noopener noreferrer">doi:10.7554/eLife.98033</a>.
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
