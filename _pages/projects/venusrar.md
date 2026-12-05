---
permalink: /blogs/venusrar/
title: "Rank the Library, Reason Over the Shortlist"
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
description: 'VenusRAR separates library-wide mutation ranking from biophysical shortlist auditing—lifting ProteinGym Spearman from ~0.518 to ~0.551, boosting Top-5 hit rate by up to 367% on ProteinGym-DMS99, and achieving a 46.7% positive rate on Cas12i3.'
---

<header class="project-hero">
  <p class="project-kicker">Agents · arXiv 2026</p>
  <h1>Rank the Library, Reason Over the Shortlist</h1>
  <p class="project-lede">
    VenusRAR separates library-wide mutation ranking from biophysical shortlist auditing—lifting ProteinGym Spearman from ~0.518 to ~0.551, boosting Top-5 hit rate by up to 367% on ProteinGym-DMS99, and achieving a 46.7% positive rate on Cas12i3.
  </p>
  <p class="project-authors">
    Yang Tan<sup>*</sup>, Yuanxi Yu<sup>*</sup>, Can Wu, Bozitao Zhong, Mingchen Li, Guisheng Fan, Jiankang Zhu, Yafeng Liang, Nanqing Dong, Liang Hong
    <br><span style="font-size:0.9em;">(* equal contribution)</span>
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://arxiv.org/abs/2602.00197" target="_blank" rel="noopener noreferrer">arXiv (2602.00197)</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusRAR" target="_blank" rel="noopener noreferrer">Code</a>
    <a class="project-btn project-btn--ghost" href="https://proteingym.org/benchmarks" target="_blank" rel="noopener noreferrer">ProteinGym</a>
  </div>
</header>

<p>
  A mutation scorer can post a strong correlation across an entire deep mutational scanning library and still place a bulky substitution inside a buried core near the top of the list. That mismatch reflects a basic gap between benchmarks and wet-lab reality: Spearman correlation evaluates thousands of variants at once, whereas an experimental team only synthesizes a handful of designs next week.
</p>
<p>
  Today, that gap is bridged by manual triage. Before ordering DNA, a researcher inspects top-scoring candidates in a structure viewer, checks packing and geometry, and discards obvious structural failures. That review is slow, subjective, and impossible to reproduce across projects. VenusRAR (Rank-and-Reason) turns this informal second pass into an explicit, repeatable stage—decoupling global library ordering from top-k synthesis selection so the two objectives stop competing inside a single score.
</p>

<section class="project-section">
  <h2>Two Stages, Two Distinct Jobs</h2>
  <p>
    VenusRAR splits zero-shot mutation prediction into two collaborative multi-agent stages, and can also run directly inside <a href="{{ '/blogs/venusfactory2/' | relative_url }}">VenusFactory2</a>:
  </p>
  <ol>
    <li><strong>Rank-Stage (Library-Wide Ordering).</strong> Context-aware signals from pretrained protein models—<a href="{{ '/blogs/venusrem/' | relative_url }}">VenusREM</a>, <a href="{{ '/blogs/prosst/' | relative_url }}">ProSST</a>, and <a href="{{ '/blogs/protssn/' | relative_url }}">ProtSSN</a>—are pooled through collaboration between a computational expert and a virtual biologist. This stage focuses strictly on ordering the full mutational landscape as cleanly as possible.</li>
    <li><strong>Reason-Stage (Biophysical Shortlist Auditing).</strong> Once a ranking exists, a multi-agent panel inspects the top candidates against geometric and packing constraints, re-evaluating whether high-scoring mutations actually make structural sense. Rather than outputting an opaque rescore, the panel produces an explicit chain of thought documenting the biophysical rationale behind each decision.</li>
  </ol>
</section>

<section class="project-section">
  <h2>Benchmarks and Wet-Lab Validation</h2>
  <p>
    Because each stage optimizes a different decision in the engineering loop, we evaluate them with stage-matched metrics—Spearman correlation for full-library ranking, Top-5 hit rate for shortlist precision, and experimental fold-changes for wet-lab validation:
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>Stage</th>
          <th>Benchmark / Target</th>
          <th>Metric</th>
          <th>Result</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Rank-Stage</td>
          <td>ProteinGym</td>
          <td>Library-wide Spearman</td>
          <td>~0.551 (up from ~0.518 for prior VenusREM-class baseline)</td>
        </tr>
        <tr>
          <td>Reason-Stage</td>
          <td>ProteinGym-DMS99</td>
          <td>Top-5 hit rate</td>
          <td>Up to +367% lift over uncalibrated shortlists</td>
        </tr>
        <tr>
          <td>End-to-End Wet Lab</td>
          <td>Cas12i3 nuclease</td>
          <td>Experimental hit rate &amp; activity</td>
          <td>14 / 30 positive (46.7%), including 4.23× and 5.05× activity gains</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p>
    The wet-lab campaign on the Cas12i3 nuclease tests whether cleaner top-of-list selection translates under tight experimental budgets. Testing a compact batch of 30 ranked-and-audited mutants yielded 14 positive variants—nearly half the plate—with top designs reaching 4.23× and 5.05× activity gains. While a single nuclease campaign does not stand in for every protein family, it demonstrates that biophysical auditing concentrates real functional hits inside a small synthesis budget.
  </p>
</section>

<section class="project-section">
  <h2>Keeping Selection Auditable Across Rounds</h2>
  <p>
    Separating statistical scoring from structural reasoning gives protein engineering workflows a cleaner contract. Future systems do not have to force one scalar score to answer both "how well is the whole library ordered?" and "which five mutants should we synthesize on Monday?" Just as important, recording the geometric rationale from the Reason-Stage turns every design cycle into structured memory that can guide the next round of experiments.
  </p>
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
