---
permalink: /blogs/venusx/
title: "Protein function was opened up at residue, fragment, and domain scale"
layout: default
project: venusx
section: overview
lang: en
alt_url: /zh/blogs/venusx/
author_profile: true
redirect_from:
- /projects/venusx/
- /pub/venusx/
- /project/venusx/
description: 'VenusX: Unlocking Fine-Grained Functional Understanding of Proteins
  (ICLR 2026).'
---

<header class="project-hero">
  <p class="project-kicker">ICLR 2026</p>
  <h1>Protein function was opened up at residue, fragment, and domain scale</h1>
  <p class="project-lede">
    A whole-protein label can look fine while the catalytic residues are wrong. VenusX scores residue, fragment, and pairwise tasks under splits that do and do not share families.
  </p>
  <p class="project-authors">
    Yang Tan, Wenrui Gou, Bozitao Zhong, Huiqun Yu, Liang Hong, Bingxin Zhou
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://openreview.net/forum?id=zcmL592XRG" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusX" target="_blank" rel="noopener noreferrer">Code</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/collections/AI4Protein/venusx-dataset" target="_blank" rel="noopener noreferrer">Dataset</a>
    <a class="project-btn project-btn--ghost" href="{{ '/blogs/venusx/leaderboard/' | relative_url }}">Leaderboard</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>Background</h2>
<p>Many protein benchmarks hand a model one label for the whole chain. The model can recognize the family and still mark the catalytic residues wrong. In the biology, function often sits at one site, one stretch, or a local match, rather than in a single class for the chain.</p>
  <h2>Why this way</h2>
<p>So the evaluation splits at those scales. At a residue, is this an active site, a binding site, a conserved site, a motif, or a domain. At a fragment, what role does the stretch have. In a pairing task, the model does not have to name the function. It only says how close two pieces are. The split then separates “is the family still in the training set” from everything else.</p>
  <h2>The pain, and why it matters</h2>
<p>The pain is that one average accuracy stirs these skills together. A model can score well by remembering the family and look as if it understood the function. The point is to leave a separate number for local transfer, for family recognition, and for local matching, so the next change to a model has a skill attached to it.</p>
  <h2>What was done</h2>
<p>VenusX names each set by task, annotation, and split. <code>VenusX_Res_Act_MF50</code> is residue-level, active-site, mixed-family, clustered at 50% fragment similarity. Cross-family splits keep train and test families apart. Mixed-family splits share them. MF50 is the fragment multi-class split. F50 and P50 are pairwise similarity at fragment and protein level. Annotations come mostly from InterPro, with BioLiP and SAbDab on some binding and epitope sets. The tables are on the <a href="{{ '/blogs/venusx/leaderboard/' | relative_url }}">leaderboard page</a>.</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/venusx.png' | relative_url }}" alt="VenusX framework: residue, fragment, and pairwise functional tasks" loading="lazy">
  <figcaption>VenusX evaluates fine-grained functional understanding across residue, fragment, and pairwise similarity settings.</figcaption>
</figure>
  <h2>What came of it</h2>
<p>On the hard cross-family residue tasks and on fragment MF50, structure-aware models such as SaProt lead. On the easier mixed-family residue tasks, sequence models such as Ankh and ESM2 lead. On F50 active-site matching, ESM-IF and Foldseek lead.</p>
  <h2>The analysis</h2>
<p>The pattern lines up with the split. While the family is still in the training split, recognizing it is enough for a sequence model. Once the family is removed, structure carries the local transfer. Pairing asks whether two local pieces correspond, and structure and alignment methods come forward. Average the cross-family number with the mixed-family number and that line disappears.</p>
  <h2>What to keep in view</h2>
<p>Before you read a number, read the split in the dataset name. Compare models inside one column. A cross-family number and a mixed-family number answer different questions.</p>
  <h2>Where this points</h2>
<p>Later protein models can report “recognized the family” and “found the residues that do the chemistry” as separate lines. VenusX is the set of rulers that keeps those lines apart.</p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>If you use VenusX, please cite:</p>
  <div class="project-cite">
{% raw %}<pre><code>@inproceedings{tan2026venusx,
   title={{VenusX}: Unlocking Fine-Grained Functional Understanding of Proteins},
   author={Yang Tan and Wenrui Gou and Bozitao Zhong and Huiqun Yu and Liang Hong and Bingxin Zhou},
   booktitle={The Fourteenth International Conference on Learning Representations},
   year={2026},
   url={https://openreview.net/forum?id=zcmL592XRG}
}</code></pre>{% endraw %}
  </div>
</section>
