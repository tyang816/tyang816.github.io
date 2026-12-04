---
permalink: /blogs/venusvaccine/
title: "Protective antigens were sharply separated from the rest"
layout: default
project: venusvaccine
section: overview
lang: en
alt_url: /zh/blogs/venusvaccine/
author_profile: true
redirect_from:
- /projects/venusvaccine/
- /pub/venusvaccine/
- /project/venusvaccine/
description: 'VenusVaccine: immunogenicity prediction with dual attention for vaccine
  target selection (ICLR 2025).'
---

<header class="project-hero">
  <p class="project-kicker">ICLR 2025</p>
  <h1>Protective antigens were sharply separated from the rest</h1>
  <p class="project-lede">
    Sequence identity is a weak proxy for protection. VenusVaccine keeps separate checkpoints for bacteria, virus, and tumor, over sequence, Foldseek, ESM3, and physicochemical descriptors.
  </p>
  <p class="project-authors">
    Song Li<sup>*</sup>, Yang Tan<sup>*</sup>, Song Ke, Liang Hong, Bingxin Zhou
    <br><span style="font-size:0.9em;">(* equal contribution)</span>
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://openreview.net/forum?id=hWmwL9gizZ" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusVaccine" target="_blank" rel="noopener noreferrer">Code</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>Background</h2>
<p>When people pick a vaccine antigen, they often start from how similar the sequence is to a known protective one. Two sequences can look alike while the surface the immune system sees does not. Protection is about that surface in an immune response, not about edit distance.</p>
  <h2>Why this way</h2>
<p>So the model learns the sequence together with the local shape of the backbone, an encoding of the 3D conformation, and physicochemical descriptors of the amino acids. Bacterial, viral, and tumor antigens are fit separately, because the immune problem in front of them is different.</p>
  <h2>The pain, and why it matters</h2>
<p>The pain is that sequence similarity ranks together antigens that do not belong together. The point is to have a ranking, split by antigen class, before the animal work, and to move the more plausible protective candidates forward.</p>
  <h2>What was done</h2>
<p>A PDB goes through <code>pdb2json.py</code> into one JSON: the amino-acid sequence, a Foldseek secondary-structure sequence, an ESM3 structure encoding, and E- and Z-descriptors. ESM, BERT, and Ankh contribute sequence features through adapters, and dual attention mixes the streams. Inference is <code>infer.py -i input.json -t Bacteria|Virus|Tumor</code>.</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/venusvaccine.png' | relative_url }}" alt="VenusVaccine overview figure" loading="lazy">
  <figcaption>VenusVaccine classifies protective antigens via dual attention over sequence, structure, and physicochemical multimodal inputs.</figcaption>
</figure>
  <h2>What came of it</h2>
<p>The output is a binary label and a probability, used to rank candidates before an experiment. Accuracy, baselines, and how “protective” was labeled are in the paper’s tables. The ICLR 2025 paper puts this encoding and the three checkpoints together.</p>
  <h2>The analysis</h2>
<p>The three checkpoints are three separate fits. The Virus weights saw viral antigens. Point them at a tumor antigen and the task has changed. Foldseek, ESM3, and the descriptors are all present in the model from the paper.</p>
  <h2>What to keep in view</h2>
<p>The probability is for the queue. Protection itself is measured in the immunization experiment. Choose <code>-t</code> from the biological question. Choosing it from a filename quietly changes the task.</p>
  <h2>Where this points</h2>
<p>Antigen selection can keep surface and chemistry beside the sequence, with a separate model for each pathogen class. Later work can take this ranking into the experimental design and see whether the candidates at the front more often hold up in immunization.</p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>If you use VenusVaccine, please cite:</p>
  <div class="project-cite">
{% raw %}<pre><code>@inproceedings{li2025immunogenicity,
title={Immunogenicity Prediction with Dual Attention Enables Vaccine Target Selection},
author={Song Li and Yang Tan and Song Ke and Liang Hong and Bingxin Zhou},
booktitle={The Thirteenth International Conference on Learning Representations},
year={2025},
url={https://openreview.net/forum?id=hWmwL9gizZ}
}</code></pre>{% endraw %}
  </div>
</section>
