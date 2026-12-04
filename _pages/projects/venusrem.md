---
permalink: /blogs/venusrem/
title: "Retrieved alignments sharply rewrote mutation scores"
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
description: 'VenusREM: retrieval-enhanced mutation effect prediction (ISMB/ECCB 2025
  / Bioinformatics).'
---

<header class="project-hero">
  <p class="project-kicker">ISMB/ECCB 2025 · Bioinformatics</p>
  <h1>Retrieved alignments sharply rewrote mutation scores</h1>
  <p class="project-lede">
    The control inside the same script is alpha 0, which leaves a ProSST-style score without the MSA. In April 2025 the full VenusREM score ranked first on ProteinGym Substitution.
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

<section class="project-section" id="story">
  <h2>Background</h2>
<p>Sequence and structure could already score a mutation. ProtSSN uses geometry and no alignment. ProSST turns local structure into tokens and models them with the sequence. In the lab there is often also a deep multiple sequence alignment, a count of what this family does at each site. That count was not yet in the score.</p>
  <h2>Why this way</h2>
<p>The setting stays zero-shot. The assay is not used to fine-tune. The alignment enters as one term in the score, and the same script can turn that term off. The difference between the two runs is what the alignment added.</p>
  <h2>The pain, and why it matters</h2>
<p>The pain is that deep evolutionary information sits unused while the model decides from one sequence and one structure. The point is to make “with the alignment” and “without it” two scores from the same computation, including the ranking you take into the wet lab.</p>
  <h2>What was done</h2>
<p>The inputs are a wild-type sequence, a structure you trust, structure tokens, an alignment, and a mutant table. The alignment is JackHMMER against UniRef100, saved as an EVCouplings <code>a2m</code>, or a ColabFold <code>a3m</code>. Structure tokens come from <code>get_struc_seq.py</code>. The mutant table comes from the assay, or <code>get_sav.py</code> builds every single-site change. <code>compute_fitness.py</code> writes the scores. <code>--alpha 0</code> turns off the MSA reweighting and leaves a ProSST-style score. Preprocessed ProteinGym v1 bundles are in the <a href="https://huggingface.co/datasets/AI4Protein/VenusREM" target="_blank" rel="noopener noreferrer">dataset</a>.</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/venusrem.png' | relative_url }}" alt="VenusREM overview figure" loading="lazy">
  <figcaption>VenusREM scores mutants by fusing PLM logits with retrieved MSA context for zero-shot fitness prediction.</figcaption>
</figure>
  <h2>What came of it</h2>
<p>In April 2025 the full score, alignment included, ranked first on ProteinGym Substitution. The aggregate uses ProteinGym’s bias-corrected protocol. The live board keeps moving. The snapshot stays on that date.</p>
  <h2>The analysis</h2>
<p>The switch inside one script is what isolates retrieval. The lead arrives after the alignment is written into the score, which is a different story from winning by switching to an unrelated method. When the alignment is shallow, the path changes to <a href="{{ '/blogs/protssn/' | relative_url }}">ProtSSN</a>, the model built for the case with no alignment.</p>
  <h2>What to keep in view</h2>
<p>The structure has to be one you trust. A bad fold makes the structure tokens look confident. Cite the rank with April 2025, and send the reader to ProteinGym for the board as it stands. The <a href="{{ '/blogs/venusrem/leaderboard/' | relative_url }}">leaderboard page</a> keeps the comparison inside the model family.</p>
  <h2>Where this points</h2>
<p>The alignment can leave the single scorer and wrap other frozen models. That is the later <a href="{{ '/blogs/venusrem-harness/' | relative_url }}">VenusREM-Harness</a>. Use it when the alignment is deep, and fall back to geometry when it is not.</p>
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
