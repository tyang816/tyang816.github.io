---
permalink: /blogs/venusfactory2/
title: "Protein discovery and directed evolution moved wholesale onto a web agent"
layout: default
project: venusfactory2
section: overview
lang: en
alt_url: /zh/blogs/venusfactory2/
author_profile: true
redirect_from:
- /projects/venusfactory2/
- /pub/venusfactory2/
- /project/venusfactory2/
description: VenusFactory2 — agent-ready web platform for protein engineering (arXiv:2603.27303).
---

<header class="project-hero">
  <p class="project-kicker">Platform · arXiv 2026</p>
  <h1>Protein discovery and directed evolution moved wholesale onto a web agent</h1>
  <p class="project-lede">
    VenusFactory2 puts data, tools, and the Venus / Prot* models behind a free web agent. Discovery and directed evolution start from that sequence of calls in the browser.
  </p>
  <p class="project-authors">
    Yang Tan, Lingrong Zhang, Mingchen Li, Yuanxi Yu, Bozitao Zhong, Bingxin Zhou, Nanqing Dong, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">Web demo</a>
    <a class="project-btn project-btn--ghost" href="https://arxiv.org/abs/2603.27303" target="_blank" rel="noopener noreferrer">Tech report</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusFactory2" target="_blank" rel="noopener noreferrer">Code</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>Background</h2>
<p>On paper, directed evolution is a short list of decisions: get the sequence and a structure, pick a scorer, list the mutations, read the ranking, choose what to make. VenusFactory had already gathered retrieval and fine-tuning into one repository. A person still had to install the stack, name the checkpoint, and find the script in the README.</p>
  <h2>Why this way</h2>
<p>That paperwork is what actually stops people. A slightly more accurate model does not remove the hours before the first score exists. So the loop moves into the browser. You name the protein and the question, and a playground or an API calls a model that is already wired in.</p>
  <h2>The pain, and why it matters</h2>
<p>The pain is the gap between the person who computes and the person who runs the experiment. The point is that discovery and directed evolution can start from one call on the web, with the data, the tools, and the Venus / Prot* models in the same place.</p>
  <h2>What was done</h2>
<p>VenusFactory2 is that web product, at <a href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">venusfactory.bio</a>. It has a playground, an API, and an agent whose job is to choose among the tools. The technical report is <a href="https://arxiv.org/abs/2603.27303" target="_blank" rel="noopener noreferrer">arXiv:2603.27303</a>. Wired in are <a href="{{ '/blogs/venusx/' | relative_url }}">VenusX</a> for local function, <a href="{{ '/blogs/venusrem/' | relative_url }}">VenusREM</a> for mutation scores when the alignment is deep, <a href="{{ '/blogs/prosst/' | relative_url }}">ProSST</a> with structure tokens, <a href="{{ '/blogs/protssn/' | relative_url }}">ProtSSN</a> with a geometric adapter and no alignment, and <a href="{{ '/blogs/venusrar/' | relative_url }}">VenusRAR</a> to audit a shortlist after a ranking exists.</p>

  <h2>What came of it</h2>
<p>The result of this round sits in the loop. A score can come back without a local GPU. The question a person asks and the model that gets called start to match.</p>
  <h2>The analysis</h2>
<p>What is worth watching is that each tool answers a different question. VenusX measures local function. VenusREM scores mutations when the alignment is deep. ProSST and ProtSSN both see sequence and structure, one as tokens and one as a geometric adapter with no alignment. VenusRAR waits until a ranking exists and then audits it. The agent is as good as its ordering of those calls.</p>
  <h2>What to keep in view</h2>
<p>A function label and a mutant score are two different decisions in the lab. When the order slips, the answer comes back complete and still misses the step you needed. <a href="{{ '/blogs/venusfactory/' | relative_url }}">VenusFactory</a> remains the repository that goes from data to a fine-tune. The website is the later system.</p>
  <h2>Where this points</h2>
<p>The next step is an agent that keeps choosing the tool for the question, and leaves a record of that choice. After a person finishes a loop in the browser, they should still be able to open the model’s own page and see where the score came from.</p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>If you use VenusFactory2, please cite the technical report:</p>
  <div class="project-cite">
{% raw %}<pre><code>@misc{tan2026venusfactory2,
  title={Self-evolving AI agents for protein discovery and directed evolution},
  author={Tan, Yang and Zhang, Lingrong and Li, Mingchen and Yu, Yuanxi and Zhong, Bozitao and Zhou, Bingxin and Dong, Nanqing and Hong, Liang},
  year={2026},
  eprint={2603.27303},
  archivePrefix={arXiv},
  primaryClass={q-bio.QM},
  url={https://arxiv.org/abs/2603.27303}
}</code></pre>{% endraw %}
  </div>
  <p>
    For the ACL Demo toolkit paper, see the
    <a href="{{ '/blogs/venusfactory/' | relative_url }}">VenusFactory</a> page.
  </p>
</section>
