---
permalink: /blogs/peta/
title: "Subword tokens sharply changed what the protein model carried downstream"
layout: default
project: peta
section: overview
lang: en
alt_url: /zh/blogs/peta/
author_profile: true
redirect_from:
- /projects/peta/
- /pub/peta/
- /project/peta/
description: 'PETA: evaluating the impact of protein transfer learning with sub-word
  tokenization on downstream applications (Journal of Cheminformatics 2024).'
---

<header class="project-hero">
  <p class="project-kicker">Journal of Cheminformatics 2024</p>
  <h1>Subword tokens sharply changed what the protein model carried downstream</h1>
  <p class="project-lede">
    One amino acid per token is a choice. It makes the vocabulary small and the sequence long. PETA varies BPE and Unigram from vocab 50 to 3200 against a per-residue baseline, with the rest of the recipe held roughly fixed.
  </p>
  <p class="project-authors">
    Yang Tan, Mingchen Li, Ziyi Zhou, Pan Tan, Huiqun Yu, Guisheng Fan, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://link.springer.com/article/10.1186/s13321-024-00884-3" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/mingchen-li/ProteinPretraining" target="_blank" rel="noopener noreferrer">Code</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>Background</h2>
<p>Protein language models almost all treat one amino acid as one token. The vocabulary stays small, a long protein is a long context, and the model predicts a residue. In natural language, subwords merge frequent pieces into one unit. The sequence shortens, and the thing being predicted changes.</p>
  <h2>Why this way</h2>
<p>That choice is moved onto proteins, with the other factors held still. Architecture and pretraining budget stay roughly fixed. Only the tokenizer changes: one token per residue, or BPE, or Unigram, with vocabularies from 50 to 3200.</p>
  <h2>The pain, and why it matters</h2>
<p>The pain is that “one residue, one token” became the default, and few comparisons hold the training fixed while looking at how it differs from subwords. The point is that, on the way to a downstream task, the change in compression and in the unit of prediction can be seen on its own.</p>
  <h2>What was done</h2>
<p>The baseline is <code>AI4Protein/deep_base</code>, vocab 33. BPE and Unigram are <code>deep_bpe_*</code> and <code>deep_unigram_*</code>. The string <code>MSLGAKPFGEKKFIEIKGRRM</code> becomes <code>M SLG AK PF GE KK FI EI KG RR M</code> under BPE at 3200. Fine-tuning uses <code>peta/train.py</code>, and pooling, precision, and whether the backbone updates stay matched across vocabularies. The data live in <a href="https://github.com/mingchen-li/ProteinPretraining" target="_blank" rel="noopener noreferrer">ProteinPretraining</a>.</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/peta.png' | relative_url }}" alt="PETA overview: sub-word tokenization for protein transfer learning" loading="lazy">
  <figcaption>PETA compares per-residue and sub-word protein tokenizers under matched pretraining and fine-tuning protocols.</figcaption>
</figure>
  <h2>What came of it</h2>
<p>Under that match, compression and downstream transfer move together, and they move differently by task and by vocabulary size. No tokenizer leads every downstream task.</p>
  <h2>The analysis</h2>
<p>A vocab of 50 makes the sequence very short, and the predicted unit is often longer than a residue. A vocab of 3200 is close to giving many residues their own token again. So “we used subwords” needs a size attached. If the training switches move with the vocabulary, the table mixes in the recipe.</p>
  <h2>What to keep in view</h2>
<p>When you pick a checkpoint, change the tokenizer with the model. A 3200 model reads a 3200 segmentation.</p>
  <h2>Where this points</h2>
<p>In protein pretraining, the definition of a token follows the task. Later work can choose the resolution for the task: stronger merges when the context must be short, a finer vocabulary when the decision is at residue level. PETA keeps that comparison.</p>
</section>

<section class="project-section">
  <h2>Where the code starts</h2>
<div class="project-cite">
<pre><code>from transformers import AutoTokenizer, AutoModelForMaskedLM

tokenizer = AutoTokenizer.from_pretrained("AI4Protein/deep_bpe_3200")
model = AutoModelForMaskedLM.from_pretrained("AI4Protein/deep_bpe_3200")

sequence = "MSLGAKPFGEKKFIEIKGRRM"
print(tokenizer.tokenize(sequence))
# ['M', 'SLG', 'AK', 'PF', 'GE', 'KK', 'FI', 'EI', 'KG', 'RR', 'M']</code></pre>
  </div>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>If you use PETA, please cite:</p>
  <div class="project-cite">
<pre><code>@article{tan2024peta,
  title={PETA: evaluating the impact of protein transfer learning with sub-word tokenization on downstream applications},
  author={Tan, Yang and Li, Mingchen and Zhou, Ziyi and Tan, Pan and Yu, Huiqun and Fan, Guisheng and Hong, Liang},
  journal={Journal of Cheminformatics},
  volume={16},
  number={1},
  pages={92},
  year={2024},
  publisher={Springer},
  doi={10.1186/s13321-024-00884-3}
}</code></pre>
  </div>
</section>
