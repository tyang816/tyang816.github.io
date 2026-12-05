---
permalink: /blogs/prosst/
title: "Turning Local Protein Structure Into Discrete Language Tokens"
layout: default
project: prosst
section: overview
lang: en
alt_url: /zh/blogs/prosst/
author_profile: true
redirect_from:
- /projects/prosst/
- /pub/prosst/
- /project/prosst/
description: 'ProSST quantizes local 3D geometry into per-residue structure tokens and models them alongside amino-acid sequences via disentangled attention—bringing structure natively into masked language model pretraining.'
---

<header class="project-hero">
  <p class="project-kicker">NeurIPS 2024 · Sequence–Structure · Masked Language Modeling</p>
  <h1>Turning Local Protein Structure Into Discrete Language Tokens</h1>
  <p class="project-lede">
    ProSST quantizes local 3D geometry into per-residue structure tokens and models them alongside amino-acid sequences via disentangled attention—bringing structure natively into masked language model pretraining.
  </p>
  <p class="project-authors">
    Mingchen Li<sup>*</sup>, Yang Tan<sup>*</sup>, Xinzhu Ma, Bozitao Zhong, Huiqun Yu, Ziyi Zhou, Wanli Ouyang, Bingxin Zhou, Pan Tan, Liang Hong
    <br><span style="font-size:0.9em;">(* equal contribution)</span>
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://proceedings.neurips.cc/paper_files/paper/2024/file/3ed57b293db0aab7cc30c44f45262348-Paper-Conference.pdf" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/ProSST" target="_blank" rel="noopener noreferrer">Code</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/AI4Protein/ProSST-2048" target="_blank" rel="noopener noreferrer">Model</a>
    <a class="project-btn project-btn--ghost" href="{{ '/blogs/prosst/leaderboard/' | relative_url }}">Leaderboard</a>
  </div>
</header>

<p>
  For years, protein language models saw only primary amino-acid strings. When 3D structure entered the picture, it typically arrived as continuous coordinates or an auxiliary graph bolted onto a transformer built to process discrete tokens. Because the two modalities did not speak the same language, structural information remained awkward to integrate directly into standard masked language model (MLM) pretraining.
</p>
<p>
  ProSST, presented at NeurIPS 2024, bridges that divide by turning local geometry into vocabulary. Given a PDB or AlphaFold structure, a structure quantizer assigns one discrete token per residue—matching the amino-acid sequence token for token—so a single masked language model can pretrain jointly over both streams.
</p>

<section class="project-section">
  <h2>Quantized Structure and Disentangled Attention</h2>
  <p>
    Rather than fusing sequence and structure prematurely into a single entangled embedding, ProSST keeps the two streams explicit through disentangled attention. Sequence patterns and local geometric patterns interact across layers while remaining separable—allowing downstream ablations to ask directly whether sequence context or 3D geometry drove a prediction.
  </p>
  <p>
    The quantizer exposes six structure vocabulary sizes (20, 128, 512, 1024, 2048, and 4096), acting as a resolution knob over local geometry: smaller codebooks discard fine geometric detail, while larger ones become harder to estimate reliably. Across zero-shot mutation tasks, <a href="https://huggingface.co/AI4Protein/ProSST-2048" target="_blank" rel="noopener noreferrer">ProSST-2048</a> provides the recommended starting point.
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>Component</th>
          <th>Configuration / Details</th>
          <th>Role in ProSST</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Structure quantizer</td>
          <td><code>SSTPredictor</code> on PDB or AlphaFold models (<code>vocab_size</code>: 20, 128, 512, 1024, 2048, 4096)</td>
          <td>Discretizes local 3D neighborhoods into per-residue structure tokens</td>
        </tr>
        <tr>
          <td>Language model</td>
          <td>MLM with disentangled attention (default: <code>AI4Protein/ProSST-2048</code>)</td>
          <td>Jointly models amino-acid and structure streams while keeping them separable</td>
        </tr>
        <tr>
          <td>Zero-shot scoring</td>
          <td>Log-likelihood ratio against the wild-type residue</td>
          <td>Scores mutations directly with no experimental assay fine-tuning</td>
        </tr>
      </tbody>
    </table>
  </div>
  <figure class="project-figure">
    <img src="{{ '/images/papers/prosst.png' | relative_url }}" alt="ProSST overview" loading="lazy">
    <figcaption>ProSST overview. ProSST couples discrete structure tokens with amino-acid sequences under a Masked LM objective and disentangled attention.</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>Quick Start</h2>
  <p>
    Always quantize input structures using the exact vocabulary size the target checkpoint was trained on—for example, pairing <code>structure_vocab_size=2048</code> with <code>AI4Protein/ProSST-2048</code>:
  </p>
  <div class="project-cite">
<pre><code>from prosst.structure.get_sst_seq import SSTPredictor
from transformers import AutoModelForMaskedLM, AutoTokenizer

# 1. Quantize local structure (vocab options: 20, 128, 512, 1024, 2048, 4096)
predictor = SSTPredictor(structure_vocab_size=2048)
result = predictor.predict_from_pdb("example.pdb")
# -&gt; [407, 998, 1841, 1421, ...]

# 2. Load the matching ProSST checkpoint
model = AutoModelForMaskedLM.from_pretrained(
    "AI4Protein/ProSST-2048", trust_remote_code=True
)
tokenizer = AutoTokenizer.from_pretrained(
    "AI4Protein/ProSST-2048", trust_remote_code=True
)</code></pre>
  </div>
</section>

<section class="project-section">
  <h2>A Structure-Aware Base for Downstream Models</h2>
  <p>
    ProSST's core contribution is bringing local 3D geometry cleanly into discrete token pretraining. On its own, the pretrained checkpoints score mutations zero-shot without assay fine-tuning and plug directly into the <a href="{{ '/blogs/venusfactory2/' | relative_url }}">VenusFactory2</a> workflow.
  </p>
  <p>
    Just as importantly, turning local structure into tunable-resolution tokens creates a structure-aware foundation that later methods can extend inside the same attention framework—for example, <a href="{{ '/blogs/venusrem/' | relative_url }}">VenusREM</a>, which builds on this base by adding retrieved evolutionary alignments to achieve its April 2025 lead on ProteinGym Substitution.
  </p>
</section>

<section class="project-section">
  <h2>Citation</h2>
  <p>If you use ProSST, please cite:</p>
  <div class="project-cite">
<pre><code>@inproceedings{li2024prosst,
  title={ProSST: Protein Language Modeling with Quantized Structure and Disentangled Attention},
  author={Li, Mingchen and Tan, Yang and Ma, Xinzhu and Zhong, Bozitao and Yu, Huiqun and Zhou, Ziyi and Ouyang, Wanli and Zhou, Bingxin and Tan, Pan and Hong, Liang},
  booktitle={Advances in Neural Information Processing Systems},
  year={2024}
}</code></pre>
  </div>
</section>
