---
permalink: /blogs/venusfactory/
title: "Retrieval and fine-tuning were pulled into one protein toolkit"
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
description: VenusFactory — integrated protein engineering system (ACL Demo 2025)
  and VenusFactory2 web release.
---

<header class="project-hero">
  <p class="project-kicker">ACL Demo 2025</p>
  <h1>Retrieval and fine-tuning were pulled into one protein toolkit</h1>
  <p class="project-lede">
    The gap this toolkit is aimed at is the distance from a paper checkpoint to a dataset, a split, and a fine-tune. Coverage is 40+ datasets and 40+ protein language models.
  </p>
  <p class="project-authors">
    Yang Tan, Chen Liu, Jingyuan Gao, Banghao Wu, Mingchen Li, Ruilin Wang, Lingrong Zhang, Huiqun Yu, Guisheng Fan, Liang Hong, Bingxin Zhou
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://aclanthology.org/2025.acl-demo.23/" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">Demo</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusFactory" target="_blank" rel="noopener noreferrer">Code</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusFactory2" target="_blank" rel="noopener noreferrer">VF2</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>Background</h2>
<p>After a paper releases a checkpoint, the next person usually still has to find the data, fix a split, and write the training loop again. That is where the person who computes and the person who works on the protein both stop.</p>
  <h2>Why this way</h2>
<p>Three jobs go into one system. Retrieval pulls a dataset for a known task. Benchmarking runs under one split convention, so two runs differ by model and task. Fine-tuning becomes a module you can start from the command line or from Gradio.</p>
  <h2>The pain, and why it matters</h2>
<p>The pain is that every task feels like an engineering project from zero. The point is that one person can reach many protein tasks through the same plumbing, including the VenusX, VenusREM, ProSST, and ProtSSN workflows.</p>
  <h2>What was done</h2>
<p>This is the ACL Demo system, VenusFactory. Coverage is 40+ datasets and 40+ protein language models. The code is <a href="https://github.com/ai4protein/VenusFactory" target="_blank" rel="noopener noreferrer">ai4protein/VenusFactory</a>.</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/venusfactory.png' | relative_url }}" alt="VenusFactory: integrated protein engineering with data retrieval and PLM fine-tuning" loading="lazy">
  <figcaption>VenusFactory unifies data retrieval, benchmarking, and modular PLM fine-tuning for protein engineering workflows.</figcaption>
</figure>
  <h2>What came of it</h2>
<p>The result is that the path is open: from data, through a shared evaluation convention, to a fine-tune you can run again. The best published number for each task still lives in that task’s own paper. The “40+” is the range one person can reach.</p>
  <h2>The analysis</h2>
<p>The repository is about plumbing. Finding data, fixing a split, and writing training stop being a fresh project every time and become a configuration. The no-code view covers the switches on that path. Finer flags in a paper’s script stay with the repository.</p>
  <h2>What to keep in view</h2>
<p>The site <a href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">venusfactory.bio</a> now opens the later web product, <a href="{{ '/blogs/venusfactory2/' | relative_url }}">VenusFactory2</a>. Cite this ACL Demo for the toolkit, and the 2026 report for the agent in the browser.</p>
  <h2>Where this points</h2>
<p>Once the tasks share one pipe, the next step is to walk discovery and directed evolution without installing the stack first. That is what the website takes on.</p>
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
