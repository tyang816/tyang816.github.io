---
permalink: /blogs/venusrem-harness/
redirect_from:
- /projects/venusrem-harness/
title: "Mutation scores rose sharply, without retraining the protein model"
layout: default
project: venusrem-harness
section: overview
lang: en
alt_url: /zh/blogs/venusrem-harness/
author_profile: true
description: 'VenusREM-Harness: a training-free harness that improves fitness prediction for any frozen protein foundation model (arXiv:2609.34654).'
---

<header class="project-hero">
  <p class="project-kicker">Fitness · arXiv 2026</p>
  <h1>Mutation scores rose sharply, without retraining the protein model</h1>
  <p class="project-lede">
    A way to raise mutation prediction by a wide margin without retraining the protein model.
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
  This is a way to raise mutation prediction by a wide margin without retraining the protein model.
</p>
<p>
  Mutation prediction works like this. One amino acid is changed for another, the model gives that change a score, and the high scores are tried first. The model still scores as usual. We then adjust the score. After the adjustment, the order sits closer to the experiment.
</p>
<p>
  We found that the models were trained on heavily overlapping sequences, so they remember which amino acids are common, and that memory gets into every mutation score. The protein being changed belongs to one family. The amino acid that family usually uses at a site is often different from the one that is most common in the whole training set.
</p>
<p>
  The family's record is a multiple sequence alignment. Proteins from the same family are lined up, and one position becomes one column. Counting how often each amino acid appears in the column tells you the family's habit there. The model does not look at the column. It uses the impression it stored in training.
</p>
<p>
  Whether to use the column depends on how sure the model is, and the two cases go in opposite directions. At a site where it can already tell high from low, and that order agrees with the assay, too much family frequency waters the call down. At a site where several amino acids get similar scores and it cannot separate them, the score looks more like the training-set average. Adding the column's frequency then moves the ranking toward the experiment. How much to add follows how unsure the model is at that site.
</p>
<p>
  Structure decides how much of the added change to keep. A protein is a packed object. An amino acid buried in the core, with a clear structure around it, usually matters more to the fold and the activity when it is swapped, so more of the family-frequency adjustment stays. An amino acid on the surface, or a site whose structure was measured poorly, carries more local error, so less of the same adjustment stays. The two quantities are how reliable the structure is, and how exposed the amino acid is.
</p>
<p>
  There are three steps. The model scores. Uncertainty sets how much of that column's amino-acid frequency is mixed into the score. Burial and structural clarity then shrink or keep the adjustment. The adjustment comes after scoring, so sequence models, models that infer sequence from structure, and models that already read structure can all use it. Across those kinds, 71 settings all gained Spearman. Spearman measures how closely the model's order matches the experimental order. 1 is the same order. 0 is no agreement.
</p>
<figure class="project-figure">
  <img src="{{ '/images/papers/venusrem-harness.png' | relative_url }}" alt="VenusREM-Harness framework" loading="lazy">
  <figcaption>The model scores first. The less sure it is at a position, the more of that column's amino-acid frequency is mixed in. Burial and structural clarity then set how much of the adjustment to keep. VenusREM2 is the average of six ProSST models after these steps.</figcaption>
</figure>
<p>
  Spearman was computed on three datasets so the proteins would change. ProteinGym is the public set of amino-acid substitution experiments. VenusMutHub is another set of mutation experiments. VenusViroHub is viral proteins. Together they are 1,211 assays and about 3.1 million measured mutations. The average Spearman gain over the 71 settings is 0.073. That 0.073 is the average of the 71.
</p>
<p>
  One model, after the three steps, moves by about that much. Six ProSST models each went through the same steps. Some of their scores sit high overall, some sit low. A plain average lets the model with the larger numbers pull the result toward itself, and you cannot see who ranked better. Each model's scores are first rewritten as how far they sit from its own average, a z-score, and then averaged. That average is VenusREM2. Its average Spearman on ProteinGym is 0.556, 0.038 above the best result at the time. Split by function, taxon, how many sequences are in the alignment, and how many mutations were tested, it is first in every group. The 0.073 is the average gain after adjusting one model. The 0.556 is six models put on the same scale and then averaged.
</p>
<p>
  When the alignment is shallow, a column has few sequences, the frequency is unstable, and mixing it in does little. When the structure is poor, it is also hard to tell which sites should keep more of the change. The earlier <a href="{{ '/blogs/venusrem/' | relative_url }}">VenusREM</a> put the alignment inside one scoring model, so other models could not use it. This time the adjustment comes after scoring, and a model that is already trained can use it.
</p>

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
