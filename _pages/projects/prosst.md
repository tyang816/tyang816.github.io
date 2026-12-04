---
permalink: /blogs/prosst/
title: "Local structure was quantized at scale into tokens beside the sequence"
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
description: 'ProSST: Protein Language Modeling with Quantized Structure and Disentangled
  Attention (NeurIPS 2024).'
---

<header class="project-hero">
  <p class="project-kicker">NeurIPS 2024</p>
  <h1>Local structure was quantized at scale into tokens beside the sequence</h1>
  <p class="project-lede">
    Continuous coordinates are an awkward extra head on a sequence transformer. ProSST gives each residue one structure token, and disentangled attention keeps that stream from being mixed into the amino-acid embedding before the model can use it.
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

<section class="project-section" id="story">
  <h2>Background</h2>
<p>Protein language models spent a long time seeing only the amino-acid string. When structure arrived, it often arrived as continuous coordinates or as a graph, sitting beside a transformer that was built to eat discrete tokens. The two sides were not speaking the same language.</p>
  <h2>Why this way</h2>
<p>Local geometry becomes words too. One structure token per residue, the same length as the amino acids, and a masked language model reads both sentences. Disentangled attention lets sequence patterns and geometric patterns meet while staying separable, so a later ablation can ask which sentence carried the gain.</p>
  <h2>The pain, and why it matters</h2>
<p>The pain is that structure could not enter the same pretraining regime as sequence. The point is that a zero-shot mutation score can see sequence and local shape together, and later retrieval models inherit a structure-aware base.</p>
  <h2>What was done</h2>
<p>The quantizer reads a PDB or an AlphaFold model. Vocabularies are 20, 128, 512, 1024, 2048, and 4096. Zero-shot scoring starts at ProSST-2048. Tokens come from <code>SSTPredictor(structure_vocab_size=2048)</code>, and the checkpoint is <code>AI4Protein/ProSST-2048</code>. Mutants are scored by log-likelihood ratio against the wild type. A 2048 model reads a 2048 vocabulary.</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/prosst.png' | relative_url }}" alt="ProSST overview: structure quantization and disentangled attention over amino-acid and structure tokens">
  <figcaption>ProSST couples discrete structure tokens with amino-acid sequences under a Masked LM objective and disentangled attention.</figcaption>
</figure>
  <h2>What came of it</h2>
<p>These checkpoints score mutants with no assay fine-tuning, and they also enter the VenusFactory2 loop. A smaller code keeps less geometry. A larger code is harder to estimate. 2048 is the one you start with.</p>
  <h2>The analysis</h2>
<p>The two sentences stay separable so a later ablation can still ask whether sequence or geometry did the work. The April 2025 lead on ProteinGym Substitution comes from <a href="{{ '/blogs/venusrem/' | relative_url }}">VenusREM</a>, which adds an alignment on this base. ProSST’s own job is to turn structure into tokens.</p>
  <h2>What to keep in view</h2>
<p>Quantize the structure with the same vocabulary the checkpoint was trained on. The score is a zero-shot log-likelihood ratio. The assay does not update the weights.</p>
  <h2>Where this points</h2>
<p>Once local structure is a token, later models can use it inside the same attention, and they can add evolutionary information back. The vocabulary size remains a resolution you can still turn.</p>
</section>

<section class="project-section">
  <h2>Where the code starts</h2>
<div class="project-cite">
<pre><code>from prosst.structure.get_sst_seq import SSTPredictor

predictor = SSTPredictor(structure_vocab_size=2048)  # 20, 128, 512, 1024, 2048, 4096
result = predictor.predict_from_pdb("example.pdb")
# → [407, 998, 1841, 1421, ...]</code></pre>
  </div>
<div class="project-cite">
<pre><code>from transformers import AutoModelForMaskedLM, AutoTokenizer

model = AutoModelForMaskedLM.from_pretrained(
    "AI4Protein/ProSST-2048", trust_remote_code=True
)
tokenizer = AutoTokenizer.from_pretrained(
    "AI4Protein/ProSST-2048", trust_remote_code=True
)</code></pre>
  </div>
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
