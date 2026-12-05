---
permalink: /blogs/venusfactory/
title: "Unifying Protein Data Retrieval and Language Model Fine-Tuning"
layout: default
project: venusfactory
section: overview
lang: en
alt_url: /zh/blogs/venusfactory/
author_profile: true
redirect_from:
- /projects/venusfactory/
- /pub/venusfactory/
- /project/venusfactory/
description: 'VenusFactory closes the engineering gap between a released checkpoint and a reproducible experiment—bringing 40+ datasets and 40+ protein language models into one unified toolkit.'
---

<header class="project-hero">
  <p class="project-kicker">ACL Demo 2025</p>
  <h1>Unifying Protein Data Retrieval and Language Model Fine-Tuning</h1>
  <p class="project-lede">
    VenusFactory closes the engineering gap between a released checkpoint and a reproducible experiment—bringing 40+ datasets and 40+ protein language models into one unified toolkit.
  </p>
  <p class="project-authors">
    Yang Tan, Chen Liu, Jingyuan Gao, Banghao Wu, Mingchen Li, Ruilin Wang, Lingrong Zhang, Huiqun Yu, Guisheng Fan, Liang Hong, Bingxin Zhou
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://aclanthology.org/2025.acl-demo.23/" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">Demo</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusFactory" target="_blank" rel="noopener noreferrer">Code</a>
    <a class="project-btn project-btn--ghost" href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">VenusFactory2</a>
  </div>
</header>

<p>
  Releasing a model checkpoint rarely finishes the handoff. Anyone trying to build on a published protein language model still has to track down the underlying datasets, reconstruct the evaluation splits, and rewrite boilerplate training loops from scratch. That repetitive setup work is where both computational researchers and wet-lab biologists lose momentum—every new protein task turns into a fresh engineering project before any modeling actually begins.
</p>
<p>
  <a href="https://github.com/ai4protein/VenusFactory" target="_blank" rel="noopener noreferrer">VenusFactory</a>, presented at the ACL 2025 System Demonstrations, eliminates that friction by turning fragmented glue code into a single reusable pipeline. Covering 40+ datasets and 40+ protein language models, it provides the shared plumbing that powers workflows across <a href="{{ '/blogs/venusx/' | relative_url }}">VenusX</a>, <a href="{{ '/blogs/venusrem/' | relative_url }}">VenusREM</a>, <a href="{{ '/blogs/prosst/' | relative_url }}">ProSST</a>, and <a href="{{ '/blogs/protssn/' | relative_url }}">ProtSSN</a>.
</p>

<section class="project-section">
  <h2>Three Engineering Jobs, One Shared Pipeline</h2>
  <p>
    Instead of maintaining separate scripts for every benchmark and checkpoint, VenusFactory consolidates the end-to-end local workflow into three coupled modules:
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>Module</th>
          <th>What It Standardizes</th>
          <th>How You Run It</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Data Retrieval</td>
          <td>Pulls structured datasets directly for target protein tasks</td>
          <td>Unified task configuration</td>
        </tr>
        <tr>
          <td>Standardized Benchmarking</td>
          <td>Runs evaluations under one shared split convention so runs differ cleanly by model and task</td>
          <td>Reproducible benchmark scripts</td>
        </tr>
        <tr>
          <td>Modular Fine-Tuning</td>
          <td>Adapts 40+ pretrained PLMs without rewriting training loops</td>
          <td>Command-line interface or no-code Gradio UI</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p>
    The dual interface balances accessibility with control: the no-code Gradio view exposes the standard configuration switches needed to move from data to a trained model quickly, while the repository scripts preserve the finer-grained flags required to reproduce paper-level setups.
  </p>
  <figure class="project-figure">
    <img src="{{ '/images/papers/venusfactory.png' | relative_url }}" alt="VenusFactory" loading="lazy">
    <figcaption>VenusFactory. An integrated protein engineering system uniting data retrieval, standardized benchmarking, and modular PLM fine-tuning across 40+ datasets and 40+ pretrained models.</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>Built for Breadth and Comparability</h2>
  <p>
    VenusFactory is deliberately engineered as infrastructure rather than a single-task leaderboard chase. The highest published score for any individual task naturally remains tied to that task's original specialized paper. What the "40+ datasets and 40+ models" footprint delivers instead is reach and comparability: one researcher can move across dozens of protein tasks through configuration rather than rebuilding pipelines from zero, and compare models on equal footing under shared split conventions.
  </p>
</section>

<section class="project-section">
  <h2>From Local Toolkit to Browser Agent</h2>
  <p>
    Standardizing retrieval, benchmarking, and fine-tuning into a single local pipe sets up the next step: running protein discovery and directed evolution without installing a local stack at all. That browser-native experience now lives at <a href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">venusfactory.bio</a> as <a href="{{ '/blogs/venusfactory2/' | relative_url }}">VenusFactory2</a>.
  </p>
  <p>
    Both systems remain active for different needs—VenusFactory serves researchers who want full local control over data, splits, and fine-tuning via <a href="https://github.com/ai4protein/VenusFactory" target="_blank" rel="noopener noreferrer">ai4protein/VenusFactory</a>, while VenusFactory2 orchestrates discovery and evolution through a web agent. When referencing our work, please cite this ACL 2025 Demo paper for the open-source toolkit, and the <a href="{{ '/blogs/venusfactory2/' | relative_url }}">2026 technical report</a> for the web agent.
  </p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>If you use VenusFactory, please cite the ACL Demo paper:</p>
  <div class="project-cite">
{% raw %}<pre><code>@inproceedings{tan-etal-2025-venusfactory,
    title = "{V}enus{F}actory: An Integrated System for Protein Engineering with Data Retrieval and Language Model Fine-Tuning",
    author = "Tan, Yang  and
      Liu, Chen  and
      Gao, Jingyuan  and
      Wu, Banghao  and
      Li, Mingchen  and
      Wang, Ruilin  and
      Zhang, Lingrong  and
      Yu, Huiqun  and
      Fan, Guisheng  and
      Hong, Liang  and
      Zhou, Bingxin",
    booktitle = "Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 3: System Demonstrations)",
    month = jul,
    year = "2025",
    address = "Vienna, Austria",
    publisher = "Association for Computational Linguistics",
    url = "https://aclanthology.org/2025.acl-demo.23/",
    doi = "10.18653/v1/2025.acl-demo.23",
    pages = "230--241"
}</code></pre>{% endraw %}
  </div>
</section>
