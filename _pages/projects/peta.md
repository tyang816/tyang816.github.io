---
permalink: /blogs/peta/
title: "Rethinking the Default Protein Tokenizer Under Controlled Pretraining"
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
description: 'PETA benchmarks per-residue, BPE, and Unigram tokenizers from vocab 50 to 3,200 under matched pretraining and fine-tuning—showing how token granularity reshapes both compression and downstream transfer.'
---

<header class="project-hero">
  <p class="project-kicker">Journal of Cheminformatics 2024 · Tokenization · Protein Transfer Learning</p>
  <h1>Rethinking the Default Protein Tokenizer Under Controlled Pretraining</h1>
  <p class="project-lede">
    Treating one amino acid as one token is a design choice, not a requirement. PETA benchmarks per-residue, BPE, and Unigram tokenizers from vocab 50 to 3,200 under matched pretraining and fine-tuning—showing how token granularity reshapes both compression and downstream transfer.
  </p>
  <p class="project-authors">
    Yang Tan, Mingchen Li, Ziyi Zhou, Pan Tan, Huiqun Yu, Guisheng Fan, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://link.springer.com/article/10.1186/s13321-024-00884-3" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/mingchen-li/ProteinPretraining" target="_blank" rel="noopener noreferrer">Code</a>
  </div>
</header>

<p>
  Almost every protein language model inherits the same default: one amino acid equals one token. That convention keeps the vocabulary compact and centers pretraining on single-residue prediction, at the cost of long sequence contexts on large proteins. In natural language processing, subword tokenization trades a larger vocabulary for shorter sequences by merging frequent fragments into single units—changing both compression and the fundamental unit the model predicts.
</p>
<p>
  Because "one residue, one token" became an unexamined default, few benchmarks have isolated what actually happens when protein models switch to subwords without changing everything else at the same time. PETA, published in the <em>Journal of Cheminformatics</em> (2024), holds the model architecture, pretraining budget, and fine-tuning recipe fixed while varying only the tokenizer—allowing the effect of compression and prediction granularity on downstream transfer to be measured cleanly on its own.
</p>

<section class="project-section">
  <h2>Controlled Comparison Across Tokenizer Families</h2>
  <p>
    All models are pretrained on <a href="https://github.com/mingchen-li/ProteinPretraining" target="_blank" rel="noopener noreferrer">ProteinPretraining</a> under roughly matched architecture and compute budgets, comparing a per-residue baseline against BPE and Unigram subword tokenizers spanning vocabulary sizes from 50 to 3,200. Downstream adaptation runs through <code>peta/train.py</code> with pooling, numerical precision, and backbone update rules held identical across vocabularies so training-recipe differences never confound the comparison.
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>Component</th>
          <th>Configuration / Checkpoints</th>
          <th>Role in PETA</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Per-residue baseline</td>
          <td><code>AI4Protein/deep_base</code> (vocab size 33)</td>
          <td>Reference one-residue-per-token model</td>
        </tr>
        <tr>
          <td>Subword families</td>
          <td><code>AI4Protein/deep_bpe_*</code> (BPE) and <code>AI4Protein/deep_unigram_*</code> (Unigram), vocab 50 to 3,200</td>
          <td>Varies sequence compression and prediction unit while holding pretraining fixed</td>
        </tr>
        <tr>
          <td>Tokenization effect</td>
          <td><code>MSLGAKPFGEKKFIEIKGRRM</code> (21 residues) → <code>M SLG AK PF GE KK FI EI KG RR M</code> (11 tokens under <code>deep_bpe_3200</code>)</td>
          <td>Compresses frequent local motifs into multi-residue subword units</td>
        </tr>
        <tr>
          <td>Matched fine-tuning</td>
          <td><code>peta/train.py</code> on ProteinPretraining-derived checkpoints</td>
          <td>Locks pooling, precision, and backbone update settings across all vocabularies</td>
        </tr>
      </tbody>
    </table>
  </div>
  <figure class="project-figure">
    <img src="{{ '/images/papers/peta.png' | relative_url }}" alt="PETA overview" loading="lazy">
    <figcaption>PETA overview. PETA compares per-residue and sub-word protein tokenizers under matched pretraining and fine-tuning protocols.</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>Compression, Vocabulary Size, and Task-Dependent Transfer</h2>
  <p>
    Under matched training and fine-tuning, sequence compression and downstream transfer move together—and shift differently depending on both the task and the vocabulary size. No single tokenizer leads every downstream application.
  </p>
  <p>
    Crucially, stating "we used subwords" is incomplete without specifying vocabulary size. A 50-token vocabulary adds only a small handful of merges on top of the 33-token base alphabet, leaving sequences relatively long and close to residue-level segmentation. Scaling up to 3,200 tokens merges many frequent multi-residue fragments, shortening sequences substantially and shifting the model's prediction unit well beyond single amino acids. Keeping the fine-tuning recipe strictly locked across that sweep ensures those performance shifts reflect tokenization itself rather than hyperparameter drift.
  </p>
</section>

<section class="project-section">
  <h2>Quick Start</h2>
  <p>
    Every checkpoint is tied to its own vocabulary and segmentation boundaries—always load the matching tokenizer alongside the model (for example, pairing <code>AI4Protein/deep_bpe_3200</code> with its 3,200-vocab tokenizer):
  </p>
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
  <h2>Choosing Token Resolution by Task</h2>
  <p>
    In protein pretraining, the definition of a token does not have to stay fixed across every problem. Future models can treat tokenization granularity as a task-aligned design choice—leaning on stronger subword merges when long contexts must be compressed, and preserving finer vocabularies when downstream decisions live at single-residue resolution. PETA provides the controlled reference to weigh that trade-off directly.
  </p>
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
