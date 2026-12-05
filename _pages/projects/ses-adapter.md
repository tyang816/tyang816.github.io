---
permalink: /blogs/ses-adapter/
title: "Adding 3D Structure to Protein Language Models at Fine-Tuning Time"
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
description: 'SES-Adapter attaches a serialized structure stream and cross-modal attention to existing PLMs—improving downstream accuracy by 3% on average (up to 11%) while accelerating fine-tuning by 362% on average (up to 1034%) over vanilla fine-tuning.'
---

<header class="project-hero">
  <p class="project-kicker">Journal of Chemical Information and Modeling 2024 · Structure Adapter · Fine-Tuning</p>
  <h1>Adding 3D Structure to Protein Language Models at Fine-Tuning Time</h1>
  <p class="project-lede">
    Full structure pretraining is a heavy bet when what you need is a stronger fine-tune. SES-Adapter attaches a serialized structure stream and cross-modal attention to existing PLMs—improving downstream accuracy by 3% on average (up to 11%) while accelerating fine-tuning by 362% on average (up to 1034%) over vanilla fine-tuning.
  </p>
  <p class="project-authors">
    Yang Tan, Mingchen Li, Bingxin Zhou, Bozitao Zhong, Lirong Zheng, Pan Tan, Ziyi Zhou, Huiqun Yu, Guisheng Fan, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://pubs.acs.org/doi/10.1021/acs.jcim.4c00689" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/tyang816/SES-Adapter" target="_blank" rel="noopener noreferrer">Code</a>
  </div>
</header>

<p>
  Downstream protein properties—subcellular localization, function, solubility, and functional annotation—frequently improve once a model can see 3D structural context. Yet pretraining a new structure-aware foundation model from scratch is expensive when the practical objective is better downstream adaptation, and rebuilding custom fusion architectures every time a new sequence backbone arrives quickly becomes unsustainable.
</p>
<p>
  SES-Adapter (Simple, Efficient, and Scalable Structure-Aware Adapter), published in the <em>Journal of Chemical Information and Modeling</em> (2024), brings 3D geometry into existing protein language models—including ESM2, ProtBert, ProtT5, and Ankh—without redesigning or re-pretraining the backbone. Instead of replacing the pretrained model, it injects structural context directly at the fine-tuning layer, evaluated head-to-head against vanilla fine-tuning of the exact same backbone.
</p>

<section class="project-section">
  <h2>Serialized Structure Meets Cross-Modal Attention</h2>
  <p>
    Given a PDB or AlphaFold structure aligned to the target sequence, SES-Adapter serializes 3D structural context into discrete tokens (with an ESM3 structure-tokenizer path included in the repository). During fine-tuning, a lightweight cross-modal attention adapter injects that structural stream into the backbone's residue representations before passing them to the downstream prediction head.
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>Component</th>
          <th>Configuration / Scope</th>
          <th>Role in the Workflow</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Structure input</td>
          <td>Sequence-aligned PDB or AlphaFold model serialized into tokens (including an ESM3 structure-tokenizer path)</td>
          <td>Supplies 3D geometric context alongside primary sequence</td>
        </tr>
        <tr>
          <td>Adapter fusion</td>
          <td>Cross-modal attention attached to an unmodified PLM backbone</td>
          <td>Carries geometric context into residue states during fine-tuning</td>
        </tr>
        <tr>
          <td>Evaluation suite</td>
          <td>9 PLMs × 9 datasets × 4 task types (localization, function, solubility, annotation)</td>
          <td>Benchmarks generalization across backbones and task metrics (accuracy, F1, MCC, AUROC, Spearman, multi-label f1_max)</td>
        </tr>
        <tr>
          <td>Entry point &amp; hardware</td>
          <td>JSON/CSV config or Hugging Face dataset ID via <code>train.py</code></td>
          <td>Runs directly on standard setups, with a 24 GB GPU as the practical reference in the README</td>
        </tr>
      </tbody>
    </table>
  </div>
  <figure class="project-figure">
    <img src="{{ '/images/papers/ses-adapter.png' | relative_url }}" alt="SES-Adapter overview" loading="lazy">
    <figcaption>SES-Adapter overview. SES-Adapter injects serialized structural tokens into a PLM via cross-modal attention without redesigning the backbone.</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>Faster Convergence and Consistent Gains Over Vanilla Fine-Tuning</h2>
  <p>
    Across the 9-model, 9-dataset, 4-task evaluation suite, attaching SES-Adapter outperforms vanilla fine-tuning of the same backbone while substantially cutting wall-clock training time:
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>Dimension (vs. Vanilla Fine-Tuning)</th>
          <th>Average Across Suite</th>
          <th>Peak Setting</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Downstream performance</td>
          <td>+3%</td>
          <td>Up to +11%</td>
        </tr>
        <tr>
          <td>Fine-tuning speed (wall-clock)</td>
          <td>362% faster</td>
          <td>Up to 1034% faster</td>
        </tr>
        <tr>
          <td>Convergence</td>
          <td>~2× faster</td>
          <td>—</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p>
    Reporting both the suite average and peak cells separates typical day-to-day gains from best-case settings. One practical boundary remains clear on hardware: SES-Adapter changes how fine-tuning absorbs structural signal and cuts training time, but it does not shrink the underlying backbone—peak GPU memory still tracks the PLM you choose, so backbone selection should match available VRAM.
  </p>
</section>

<section class="project-section">
  <h2>A Reusable Bridge as Backbones Evolve</h2>
  <p>
    Decoupling structure injection into a fine-tuning adapter keeps structural modeling portable as foundation models turn over. Whenever a stronger sequence PLM is released, the same workflow applies directly without re-pretraining from scratch: serialize the structure, attach cross-modal attention, and compare against vanilla fine-tuning of that backbone to measure whether 3D context pays off on the target task.
  </p>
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
