---
permalink: /blogs/venusfactory2/
title: "Protein Discovery and Directed Evolution, Orchestrated by a Web Agent"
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
description: 'VenusFactory2 places data, bioinformatics tooling, and the Venus / Prot* model families behind a free web agent, playground, and API—turning multi-step computational protein design into a browser-native workflow.'
---

<header class="project-hero">
  <p class="project-kicker">Platform · arXiv 2026</p>
  <h1>Protein Discovery and Directed Evolution, Orchestrated by a Web Agent</h1>
  <p class="project-lede">
    VenusFactory2 places data, bioinformatics tooling, and the Venus / Prot* model families behind a free web agent, playground, and API—turning multi-step computational protein design into a browser-native workflow.
  </p>
  <p class="project-authors">
    Yang Tan, Lingrong Zhang, Mingchen Li, Yuanxi Yu, Bozitao Zhong, Bingxin Zhou, Nanqing Dong, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">Web Demo</a>
    <a class="project-btn project-btn--ghost" href="https://arxiv.org/abs/2603.27303" target="_blank" rel="noopener noreferrer">Tech Report</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusFactory2" target="_blank" rel="noopener noreferrer">Code</a>
  </div>
</header>

<p>
  On paper, computational directed evolution looks deceptively linear: retrieve a sequence and structure, pick a scoring model, enumerate variants, rank candidates, and decide what to synthesize. In practice, that loop rarely starts cleanly.
</p>
<p>
  Our earlier <a href="{{ '/blogs/venusfactory/' | relative_url }}">VenusFactory</a> toolkit unified retrieval and fine-tuning into a single repository, yet running it still meant configuring local environments, provisioning GPUs, matching checkpoint names, and digging through README scripts. For wet-lab biologists, that setup overhead—not a two-point difference on a benchmark—is what actually blocks adoption. Improving a model's accuracy does not erase the hours spent before a researcher gets their first usable score.
</p>
<p>
  <a href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">VenusFactory2</a> closes the gap between the person who builds models and the person who runs the assay. Instead of shipping another local stack, it moves the entire discovery and evolution loop into the browser—exposing a playground, an API, and an autonomous agent wired directly to data, tools, and pretrained models, with no local GPU required.
</p>

<section class="project-section">
  <h2>Matching the Model to the Question</h2>
  <p>
    A protein engineering agent is only useful if it routes each biological question to the right regime. Rather than treating every prompt as a single generic scoring job, VenusFactory2 wires together specialized models from the Venus and Prot* families, each covering a distinct signal and stage of the workflow:
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>Tool</th>
          <th>Primary Role</th>
          <th>Signal / Regime</th>
          <th>Stage in the Loop</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><a href="{{ '/blogs/venusx/' | relative_url }}">VenusX</a></td>
          <td>Local function prediction</td>
          <td>Residue-level functional properties</td>
          <td>Discovery &amp; annotation</td>
        </tr>
        <tr>
          <td><a href="{{ '/blogs/venusrem/' | relative_url }}">VenusREM</a></td>
          <td>Zero-shot mutation scoring</td>
          <td>Sequence + deep multiple sequence alignments (MSAs)</td>
          <td>Variant ranking (deep MSA)</td>
        </tr>
        <tr>
          <td><a href="{{ '/blogs/prosst/' | relative_url }}">ProSST</a></td>
          <td>Sequence-structure fitness scoring</td>
          <td>Sequence paired with discrete structure tokens</td>
          <td>Variant ranking (structure-aware)</td>
        </tr>
        <tr>
          <td><a href="{{ '/blogs/protssn/' | relative_url }}">ProtSSN</a></td>
          <td>Alignment-free fitness scoring</td>
          <td>Sequence + geometric structure adapter (no MSA required)</td>
          <td>Variant ranking (shallow / no MSA)</td>
        </tr>
        <tr>
          <td><a href="{{ '/blogs/venusrar/' | relative_url }}">VenusRAR</a></td>
          <td>Post-ranking shortlist auditing</td>
          <td>Candidate verification after initial scoring</td>
          <td>Final selection before synthesis</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>

<section class="project-section">
  <h2>Why Call Ordering Is the Real Bottleneck</h2>
  <p>
    Putting models behind a web interface is straightforward; sequencing them reliably is not. In the lab, predicting a local function label and scoring a point mutation lead to completely different experimental decisions. Likewise, invoking an alignment-dependent scorer when a family has a shallow MSA—or running an auditing tool before a candidate ranking exists—breaks the logic of the workflow.
  </p>
  <p>
    This is the failure mode we watch most closely: when an agent gets the tool order wrong, it can still return a polished, complete-looking report that quietly skips the step the researcher actually needed. The value of the agent therefore rests less on wrapping individual checkpoints and more on aligning the user's experimental question with the right tool chain and execution order.
  </p>
</section>

<section class="project-section">
  <h2>Repository vs. Web System—and What Comes Next</h2>
  <p>
    <a href="{{ '/blogs/venusfactory/' | relative_url }}">VenusFactory</a> and VenusFactory2 serve complementary roles rather than replacing one another. VenusFactory remains the open-source codebase for researchers who want full local control from dataset curation through model fine-tuning. VenusFactory2 is the web-native system built on top of that foundation for immediate, interactive execution.
  </p>
  <p>
    Looking ahead, our focus is on transparent, auditable orchestration. An agent should not just pick the right tool for a question—it should leave an explicit record of why it made that choice. Once a researcher finishes a design loop in the browser, they should be able to click straight through to the underlying model's own page and verify exactly how every score was produced.
  </p>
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
