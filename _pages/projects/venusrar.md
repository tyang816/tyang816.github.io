---
permalink: /blogs/venusrar/
title: "Biophysical reasoning sharply rewrote the ranked mutations"
layout: default
project: venusrar
section: overview
lang: en
alt_url: /zh/blogs/venusrar/
author_profile: true
redirect_from:
- /projects/venusrar/
- /pub/venusrar/
- /project/venusrar/
description: 'VenusRAR (Rank-and-Reason): multi-agent collaboration for zero-shot
  protein mutation prediction (arXiv:2602.00197).'
---

<header class="project-hero">
  <p class="project-kicker">Agents · arXiv 2026</p>
  <h1>Biophysical reasoning sharply rewrote the ranked mutations</h1>
  <p class="project-lede">
    Rank-Stage moves Spearman from about 0.518 to about 0.551. Reason-Stage moves the shortlist: Top-5 hit rate on ProteinGym-DMS99 rose by up to 367%.
  </p>
  <p class="project-authors">
    Yang Tan<sup>*</sup>, Yuanxi Yu<sup>*</sup>, Can Wu, Bozitao Zhong, Mingchen Li, Guisheng Fan, Jiankang Zhu, Yafeng Liang, Nanqing Dong, Liang Hong
    <br><span style="font-size:0.9em;">(* equal contribution)</span>
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://arxiv.org/abs/2602.00197" target="_blank" rel="noopener noreferrer">arXiv</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusRAR" target="_blank" rel="noopener noreferrer">Code</a>
    <a class="project-btn project-btn--ghost" href="https://proteingym.org/benchmarks" target="_blank" rel="noopener noreferrer">ProteinGym</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>Background</h2>
<p>A mutation scorer can post a high correlation over a whole library and still put a large substitution at a buried site near the top. The correlation is taken over every mutant. The ten you would synthesize this week are a much shorter list.</p>
  <h2>Why this way</h2>
<p>So the work splits in two. First a group of protein language models ranks the library. Then a panel looks at the top of that list with geometry and packing, and writes the reason down. The first stage answers who ranks higher overall. The second answers which few are worth making.</p>
  <h2>The pain, and why it matters</h2>
<p>The pain is the manual review that still sits between a high score and a design you can run. It is slow, and each person brings a different standard. The point is to make that review a second stage you can run again, so the hit rate on the shortlist and the correlation on the library stop sharing one number.</p>
  <h2>What was done</h2>
<p>Rank-Stage pools context-aware model signals with a computational expert and a virtual biologist. Reason-Stage is an agent panel that checks geometric and structural constraints and writes the chain of thought. <a href="{{ '/blogs/venusrem/' | relative_url }}">VenusREM</a>, <a href="{{ '/blogs/prosst/' | relative_url }}">ProSST</a>, and <a href="{{ '/blogs/protssn/' | relative_url }}">ProtSSN</a> feed the first stage. The loop can also run through <a href="{{ '/blogs/venusfactory2/' | relative_url }}">VenusFactory2</a>.</p>

  <h2>What came of it</h2>
<p>On ProteinGym, Rank-Stage reaches Spearman about 0.551, against about 0.518 for the prior VenusREM-class baseline. On ProteinGym-DMS99, Reason-Stage lifts Top-5 hit rate by up to 367%. On Cas12i3, 30 mutants were tested, 14 were positive, 46.7%, including activity gains of 4.23× and 5.05×.</p>
  <h2>The analysis</h2>
<p>The 0.551 says the full library is ordered more cleanly. The 367% says the top of the shortlist hits more often. The two numbers describe two stages. The wet-lab round is one nuclease: the shortlist contained real activity gains, and thirty designs show how dense that round was.</p>
  <h2>What to keep in view</h2>
<p>When you tell the result, say which stage you mean. The library uses Spearman. The few you would synthesize use hit rate. The fold-changes belong to the Cas12i3 round.</p>
  <h2>Where this points</h2>
<p>A ranking model and a structural constraint can split the job. Later systems can keep “how accurate is the library” and “do we make these five” as two steps, and keep the geometric reason from the second step for the next round of experiments.</p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <div class="project-cite">
{% raw %}<pre><code>@misc{tan2026venusrar,
  title={Rank-and-Reason: Multi-Agent Collaboration Accelerates Zero-Shot Protein Mutation Prediction},
  author={Tan, Yang and Yu, Yuanxi and Wu, Can and Zhong, Bozitao and Li, Mingchen and Fan, Guisheng and Zhu, Jiankang and Liang, Yafeng and Dong, Nanqing and Hong, Liang},
  year={2026},
  eprint={2602.00197},
  archivePrefix={arXiv},
  primaryClass={q-bio.QM},
  url={https://arxiv.org/abs/2602.00197}
}</code></pre>{% endraw %}
  </div>
</section>
