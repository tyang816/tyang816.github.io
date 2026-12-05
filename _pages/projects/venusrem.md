---
permalink: /blogs/venusrem/
title: "Bringing Evolutionary Retrieval Into Zero-Shot Mutation Scoring"
layout: default
project: venusrem
section: overview
lang: en
alt_url: /zh/blogs/venusrem/
author_profile: true
redirect_from:
- /projects/venusrem/
- /pub/venusrem/
- /project/venusrem/
description: 'VenusREM fuses pretrained sequence-structure logits with retrieved multiple sequence alignments inside a single zero-shot scoring loop—with an internal --alpha 0 switch to isolate retrieval—ranking first on ProteinGym Substitution in April 2025.'
---

<header class="project-hero">
  <p class="project-kicker">ISMB/ECCB 2025 · Bioinformatics</p>
  <h1>Bringing Evolutionary Retrieval Into Zero-Shot Mutation Scoring</h1>
  <p class="project-lede">
    VenusREM fuses pretrained sequence-structure logits with retrieved multiple sequence alignments inside a single zero-shot scoring loop—with an internal <code>--alpha 0</code> switch to isolate retrieval—ranking first on ProteinGym Substitution in April 2025.
  </p>
  <p class="project-authors">
    Yang Tan, Ruilin Wang, Banghao Wu, Liang Hong, Bingxin Zhou
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://academic.oup.com/bioinformatics/article/41/Supplement_1/i401/8199374" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusREM" target="_blank" rel="noopener noreferrer">Code</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/datasets/AI4Protein/VenusREM" target="_blank" rel="noopener noreferrer">Dataset</a>
    <a class="project-btn project-btn--ghost" href="https://proteingym.org/benchmarks" target="_blank" rel="noopener noreferrer">ProteinGym</a>
    <a class="project-btn project-btn--ghost" href="{{ '/blogs/venusrem/leaderboard/' | relative_url }}">Leaderboard</a>
  </div>
</header>

<p>
  Sequence- and structure-based models can already score point mutations without experimental supervision: <a href="{{ '/blogs/protssn/' | relative_url }}">ProtSSN</a> captures local geometry without alignments, while <a href="{{ '/blogs/prosst/' | relative_url }}">ProSST</a> discretizes local structure into tokens modeled alongside sequence. Yet in real protein engineering campaigns, researchers often have a third high-signal asset sitting right beside the target—a deep multiple sequence alignment (MSA) recording what evolution actually tolerates at every site across the family. Leaving that evolutionary record out forces the scorer to judge mutations from a single sequence and fold alone.
</p>
<p>
  VenusREM closes that gap while staying strictly zero-shot: no assay data is used for fine-tuning. Instead, retrieved evolutionary statistics enter as an explicit reweighting term fused with pretrained model logits inside the same computation. Crucially, the scoring script exposes <code>--alpha 0</code> as a built-in ablation switch—disabling MSA reweighting cleanly recovers a ProSST-style score, turning "with retrieval" and "without retrieval" into two directly comparable outputs from the exact same pipeline, including the candidate ranking taken into the wet lab.
</p>

<section class="project-section">
  <h2>Inside the Scoring Pipeline</h2>
  <p>
    Running VenusREM requires a wild-type sequence, a reliable structure, a homologous alignment, and a target mutation list. The repository organizes these inputs into a lightweight, scriptable pipeline (with preprocessed ProteinGym v1 bundles included in the <a href="https://huggingface.co/datasets/AI4Protein/VenusREM" target="_blank" rel="noopener noreferrer">dataset</a>):
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>Component</th>
          <th>Format / Tooling</th>
          <th>Role in the Pipeline</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Structure tokens</td>
          <td><code>get_struc_seq.py</code> on a trusted 3D structure</td>
          <td>Encodes local structural context into discrete tokens</td>
        </tr>
        <tr>
          <td>Retrieved alignment</td>
          <td>JackHMMER against UniRef100 (EVCouplings <code>.a2m</code>) or ColabFold <code>.a3m</code></td>
          <td>Supplies site-level homologous family frequencies</td>
        </tr>
        <tr>
          <td>Mutant table</td>
          <td>Experimental assay table or exhaustive single-site scan via <code>get_sav.py</code></td>
          <td>Defines the substitution space to score</td>
        </tr>
        <tr>
          <td>Zero-shot scoring</td>
          <td><code>compute_fitness.py</code> (<code>--alpha 0</code> disables MSA reweighting)</td>
          <td>Fuses PLM logits with MSA context or runs the alignment-free control</td>
        </tr>
      </tbody>
    </table>
  </div>
  <figure class="project-figure">
    <img src="{{ '/images/papers/venusrem.png' | relative_url }}" alt="VenusREM overview" loading="lazy">
    <figcaption>VenusREM overview. VenusREM scores point mutations by fusing pretrained protein language model logits with retrieved MSA context for zero-shot fitness prediction.</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>Isolating the Gain on ProteinGym</h2>
  <p>
    Evaluating the full retrieval-enabled score under ProteinGym's bias-corrected aggregation protocol placed VenusREM first on ProteinGym Substitution in April 2025. Because the public benchmark updates continuously, readers should check <a href="https://proteingym.org/benchmarks" target="_blank" rel="noopener noreferrer">ProteinGym</a> directly for live standings, while the project <a href="{{ '/blogs/venusrem/leaderboard/' | relative_url }}">Leaderboard</a> tracks controlled within-family comparisons.
  </p>
  <p>
    What makes the benchmark jump informative is the single-script control. Switching <code>--alpha</code> from 0 to the full retrieval setting shows that the gain arrives directly from writing homologous alignment context into the logits—not from swapping in an unrelated architecture or retraining on new data.
  </p>
</section>

<section class="project-section">
  <h2>Structural Reliability, Shallow MSAs, and What Comes Next</h2>
  <p>
    Because VenusREM relies on both structural tokens and homologous counts, two practical boundaries define when to use it:
  </p>
  <ul>
    <li><strong>Structure quality matters.</strong> VenusREM expects a fold you trust; an inaccurate structure can produce misleadingly confident structure tokens.</li>
    <li><strong>Alignment depth determines the model choice.</strong> VenusREM shines when a protein family has a deep MSA. When the alignment is shallow or unavailable, workflows should fall back to geometry-driven, alignment-free scoring via <a href="{{ '/blogs/protssn/' | relative_url }}">ProtSSN</a>.</li>
  </ul>
  <p>
    Tying retrieval inside a single scorer proved the value of explicit evolutionary fusion, and pointed directly to the next architectural step: lifting the alignment adjustment out of one model so it can wrap any frozen protein foundation model. That decoupled, model-agnostic design became <a href="{{ '/blogs/venusrem-harness/' | relative_url }}">VenusREM-Harness</a>.
  </p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>If you use VenusREM, please cite:</p>
  <div class="project-cite">
<pre><code>@article{tan2025venusrem,
    author = {Tan, Yang and Wang, Ruilin and Wu, Banghao and Hong, Liang and Zhou, Bingxin},
    title = {From high-throughput evaluation to wet-lab studies: advancing mutation effect prediction with a retrieval-enhanced model},
    journal = {Bioinformatics},
    volume = {41},
    number = {Supplement_1},
    pages = {i401-i409},
    year = {2025},
    doi = {10.1093/bioinformatics/btaf189}
}</code></pre>
  </div>
</section>
