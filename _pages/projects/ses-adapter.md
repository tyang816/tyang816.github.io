---
permalink: /blogs/ses-adapter/
title: "A structure adapter sharply lifted fine-tuning, and cut the time"
layout: default
project: ses-adapter
section: overview
lang: en
alt_url: /zh/blogs/ses-adapter/
author_profile: true
redirect_from:
- /projects/ses-adapter/
- /pub/ses-adapter/
- /project/ses-adapter/
description: 'SES-Adapter: simple, efficient, and scalable structure-aware adapters
  that boost protein language models (JCIM 2024).'
---

<header class="project-hero">
  <p class="project-kicker">Journal of Chemical Information and Modeling 2024</p>
  <h1>A structure adapter sharply lifted fine-tuning, and cut the time</h1>
  <p class="project-lede">
    Full structure pretraining is a large bet if all you need is a better fine-tune. SES-Adapter keeps the protein language model and adds a serialized structure stream. The comparison is vanilla fine-tuning of the same backbone.
  </p>
  <p class="project-authors">
    Yang Tan, Mingchen Li, Bingxin Zhou, Bozitao Zhong, Lirong Zheng, Pan Tan, Ziyi Zhou, Huiqun Yu, Guisheng Fan, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://pubs.acs.org/doi/10.1021/acs.jcim.4c00689" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/tyang816/SES-Adapter" target="_blank" rel="noopener noreferrer">Code</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>Background</h2>
<p>Labels for localization, function, solubility, and annotation often move once a model can see 3D context. Pretraining a new structure foundation model for that movement spends the cost on pretraining, while what you often want is a better fine-tune.</p>
  <h2>Why this way</h2>
<p>The backbone stays. A stream of structure tokens is added beside it, and cross-modal attention carries geometry into the residue states during fine-tuning, then into the downstream head. The comparison is vanilla fine-tuning of the same protein language model.</p>
  <h2>The pain, and why it matters</h2>
<p>The pain is rebuilding a structure fusion every time the backbone changes. The point is that models you already have, ESM2, ProtBert, ProtT5, Ankh, can meet structure at fine-tuning time, and the training gets shorter as well.</p>
  <h2>What was done</h2>
<p>Structure comes from a PDB or AlphaFold model aligned to the sequence, and is serialized into tokens. The repository includes an ESM3 structure-tokenizer path. The scope is nine protein language models, nine datasets, and four task types: localization, function, solubility, and annotation. A JSON or CSV config, or a Hugging Face dataset id, then <code>train.py</code>.</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/ses-adapter.png' | relative_url }}" alt="SES-Adapter overview: structure serialization with cross-modal attention on PLMs" loading="lazy">
  <figcaption>SES-Adapter injects serialized structural tokens into a PLM via cross-modal attention without redesigning the backbone.</figcaption>
</figure>
  <h2>What came of it</h2>
<p>Against vanilla fine-tuning, downstream performance rose by up to 11% and by 3% on average. Training sped up by up to 1034% and by 362% on average, and converged about twice as fast. Memory still follows the backbone. The practical line in the README is a 24 GB GPU.</p>
  <h2>The analysis</h2>
<p>The 11% and the 1034% are the best cells. The 3% and the 362% are the more typical movement across the nine-by-nine-by-four suite. The speedup is the wall-clock of the fine-tune. Use the metric the task used: accuracy, F1, MCC, AUROC, Spearman, or multi-label <code>f1_max</code>.</p>
  <h2>What to keep in view</h2>
<p>Choose the backbone for the memory you have. The adapter changes how fine-tuning meets structure. It does not turn a large model into a small one.</p>
  <h2>Where this points</h2>
<p>Structure can enter an existing protein language model at the fine-tuning layer, without swapping the foundation model every time. When a new backbone arrives, the same road still applies: serialize the structure, cross-modal attention, and the same vanilla-fine-tune comparison, to see whether adding it is worth it.</p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>If you use SES-Adapter, please cite:</p>
  <div class="project-cite">
<pre><code>@article{tan2024ses-adapter,
  title={Simple, Efficient, and Scalable Structure-Aware Adapter Boosts Protein Language Models},
  author={Tan, Yang and Li, Mingchen and Zhou, Bingxin and Zhong, Bozitao and Zheng, Lirong and Tan, Pan and Zhou, Ziyi and Yu, Huiqun and Fan, Guisheng and Hong, Liang},
  journal={Journal of Chemical Information and Modeling},
  volume={64},
  number={16},
  pages={6338-6349},
  year={2024},
  publisher={American Chemical Society},
  doi={10.1021/acs.jcim.4c00689}
}</code></pre>
  </div>
</section>
