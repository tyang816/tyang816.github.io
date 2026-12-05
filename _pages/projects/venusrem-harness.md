---
permalink: /blogs/venusrem-harness/
redirect_from:
- /projects/venusrem-harness/
title: "Lifting Zero-Shot Mutation Prediction Without Retraining"
layout: default
project: venusrem-harness
section: overview
lang: en
alt_url: /zh/blogs/venusrem-harness/
author_profile: true
description: 'A model-agnostic evolutionary and structural harness that improves 71 out of 71 protein model settings across 3.1 million mutations.'
---

<header class="project-hero">
  <p class="project-kicker">Fitness · arXiv 2026</p>
  <h1>Lifting Zero-Shot Mutation Prediction Without Retraining</h1>
  <p class="project-lede">
    A model-agnostic evolutionary and structural harness that improves 71 out of 71 protein model settings across 3.1 million mutations.
  </p>
  <p class="project-authors">
    Yang Tan, Qijia Tian, Gangyu Sun, Bozitao Zhong, Mingchen Li, Yuanxi Yu, Nanqing Dong, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://arxiv.org/abs/2609.34654" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusREM-Harness" target="_blank" rel="noopener noreferrer">Code</a>
    <a class="project-btn project-btn--ghost" href="https://proteingym.org/benchmarks" target="_blank" rel="noopener noreferrer">ProteinGym</a>
  </div>
</header>

<p>
  Pretrained protein foundation models can score millions of amino acid substitutions in seconds, yet their zero-shot rankings still drift from experimental fitness assays. The default response in the field has been to scale up parameters or fine-tune on more data. VenusREM-Harness takes a different route: leave the model weights untouched and recalibrate the scores after inference.
</p>

<section class="project-section">
  <h2>The Bias Baked Into Pretrained Scores</h2>
  <p>
    Protein language models are trained on massive, heavily redundant sequence databases. That redundancy leaves a statistical imprint in the weights: the model internalizes which amino acids are globally common across the sequence universe, and that background prior bleeds into every mutation score.
  </p>
  <p>
    When evaluating a specific protein, however, global prevalence is often the wrong reference frame. What matters is what evolution tolerates at that exact position within that protein's own homologous family. A multiple sequence alignment (MSA) records this directly—aligning family members turns each site into a column whose amino acid frequencies reflect local evolutionary constraints. Standard pretrained models never consult that column at inference time; they rely solely on compressed impressions memorized during pretraining.
  </p>
</section>

<section class="project-section">
  <h2>Post-Hoc Calibration in Three Stages</h2>
  <p>
    Simply mixing MSA frequencies into model logits is too blunt. VenusREM-Harness operates downstream of any pretrained scorer using two coupled gating mechanisms:
  </p>
  <ol>
    <li><strong>Base scoring.</strong> Any pretrained model scores candidate substitutions as usual.</li>
    <li><strong>Uncertainty-gated evolutionary correction.</strong> Evolutionary priors help and hurt in opposite regimes. At sites where a model already separates high- and low-fitness substitutions with high confidence, injecting family frequencies dilutes a well-calibrated call. The correction pays off when the model is uncertain—sites where competing substitutions receive flat, nearly indistinguishable scores that collapse toward the training-set average. Scaling the column-frequency term by site-level uncertainty injects evolutionary signal precisely where the model cannot resolve the ranking on its own.</li>
    <li><strong>Structure-guided attenuation.</strong> Not every residue carries the same structural stakes. Substitutions buried in a well-resolved core are tightly coupled to fold stability and function, so more of the evolutionary correction is preserved. Solvent-exposed surface residues—or regions with poorly resolved structure—introduce greater local noise, so the adjustment is damped. Together, residue burial and structural reliability determine how much of the correction survives.</li>
  </ol>
  <figure class="project-figure">
    <img src="{{ '/images/papers/venusrem-harness.png' | relative_url }}" alt="The VenusREM-Harness framework" loading="lazy">
    <figcaption>The VenusREM-Harness framework. After baseline scoring, site-level uncertainty sets the weight of the MSA column-frequency adjustment, while structural burial and reliability modulate how much of that adjustment is retained. Averaging z-score normalized outputs across six calibrated ProSST models produces VenusREM2.</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>Consistent Gains Across 3.1 Million Mutations</h2>
  <p>
    Because the harness acts strictly on post-inference scores, it works across architectures—sequence-only language models, inverse folding models that infer sequence from structure, and multimodal models that ingest structure directly.
  </p>
  <p>
    We evaluated VenusREM-Harness across three benchmarks: ProteinGym (public substitution assays), VenusMutHub, and VenusViroHub (viral proteins), totaling 1,211 assays and roughly 3.1 million measured mutations. Every single one of the 71 model-benchmark settings improved in Spearman rank correlation, with an average single-model gain of +0.073.
  </p>
  <p>
    Combining calibrated models pushes accuracy further. We passed six ProSST models through the same harness. Because raw score scales differ markedly across models, plain averaging lets higher-magnitude models dominate and blurs ranking signal. Standardizing each model's calibrated scores via z-score normalization before averaging yields VenusREM2.
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>Method</th>
          <th>Evaluation Scope</th>
          <th>Key Result</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>VenusREM-Harness (single-model calibration)</td>
          <td>71 settings across ProteinGym, VenusMutHub &amp; VenusViroHub (1,211 assays, ~3.1M mutations)</td>
          <td>+0.073 mean Spearman gain (71/71 improved)</td>
        </tr>
        <tr>
          <td>VenusREM2 (6-model z-score ensemble)</td>
          <td>ProteinGym</td>
          <td>0.556 mean Spearman (+0.038 over prior SOTA; #1 across all splits)</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p>
    On ProteinGym, VenusREM2 ranks first across every stratification—functional category, taxon, MSA depth, and mutation count.
  </p>
</section>

<section class="project-section">
  <h2>Boundaries and Architectural Shift</h2>
  <p>
    Post-hoc calibration is bounded by the quality of the auxiliary signals it reads. When an MSA is shallow, column frequencies become noisy and offer little lift over the base model. Likewise, poorly resolved structures weaken the burial and reliability estimates needed to modulate corrections cleanly.
  </p>
  <p>
    Our earlier <a href="{{ '/blogs/venusrem/' | relative_url }}">VenusREM</a> embedded alignment signals directly inside a single bespoke scoring architecture, tying the gain to one model. By pulling evolutionary and structural calibration outside the weights into a standalone post-hoc harness, VenusREM-Harness turns the same biological priors into a drop-in upgrade for any pretrained protein model.
  </p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>If you use VenusREM-Harness or VenusREM2, please cite:</p>
  <div class="project-cite">
{% raw %}<pre><code>@misc{tan2026venusremharness,
  title={A General Harness for Protein Foundation Model Fitness Prediction},
  author={Tan, Yang and Tian, Qijia and Sun, Gangyu and Zhong, Bozitao and Li, Mingchen and Yu, Yuanxi and Dong, Nanqing and Hong, Liang},
  year={2026},
  eprint={2609.34654},
  archivePrefix={arXiv},
  primaryClass={q-bio.QM},
  url={https://arxiv.org/abs/2609.34654}
}</code></pre>{% endraw %}
  </div>
</section>
