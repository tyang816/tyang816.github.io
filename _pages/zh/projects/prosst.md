---
permalink: /zh/blogs/prosst/
title: "局部结构被大规模量化成词，再和序列放在一起"
layout: default
project: prosst
section: overview
lang: zh-CN
alt_url: /blogs/prosst/
author_profile: true
description: ProSST：量化结构与解耦注意力的蛋白质语言建模（NeurIPS 2024）。
redirect_from:
- /zh/projects/prosst/
- /zh/pub/prosst/
- /zh/project/prosst/
---

<header class="project-hero">
  <p class="project-kicker">NeurIPS 2024</p>
  <h1>局部结构被大规模量化成词，再和序列放在一起</h1>
  <p class="project-lede">
    连续坐标对序列 Transformer 来说是一个别扭的额外头。ProSST 给每个残基一个结构词，解耦注意力让这条流在被用到之前，不先混进氨基酸嵌入。
  </p>
  <p class="project-authors">
    Mingchen Li<sup>*</sup>, Yang Tan<sup>*</sup>, Xinzhu Ma, Bozitao Zhong, Huiqun Yu, Ziyi Zhou, Wanli Ouyang, Bingxin Zhou, Pan Tan, Liang Hong
    <br><span style="font-size:0.9em;">（* 共同一作）</span>
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://proceedings.neurips.cc/paper_files/paper/2024/file/3ed57b293db0aab7cc30c44f45262348-Paper-Conference.pdf" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/ProSST" target="_blank" rel="noopener noreferrer">代码</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/AI4Protein/ProSST-2048" target="_blank" rel="noopener noreferrer">模型</a>
    <a class="project-btn project-btn--ghost" href="{{ '/blogs/prosst/leaderboard/' | relative_url }}">排行榜</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>背景</h2>
<p>蛋白质语言模型长期只看见氨基酸串。结构若要进来，常常是一串连续坐标，或者一张图，接在一个本来吃离散 token 的 Transformer 旁边，两边的语言并不一样。</p>
  <h2>为什么这么做</h2>
<p>把局部几何也变成词。每个残基一个结构 token，和氨基酸等长，掩码语言模型同时看两句。解耦注意力让序列的规律和几何的规律能够相遇，同时还能分开，这样以后可以问增益来自哪一句。</p>
  <h2>痛点和意义</h2>
<p>痛点是结构信息进不了和序列同一套预训练。意义是零样本的突变分数可以同时看见序列和局部形状，后面的检索模型也有了一个结构感知的底座。</p>
  <h2>做了什么</h2>
<p>量化器读 PDB 或 AlphaFold 模型。词表有 20、128、512、1024、2048 和 4096。零样本打分从 ProSST-2048 开始，用 <code>SSTPredictor(structure_vocab_size=2048)</code> 产生 token，检查点是 <code>AI4Protein/ProSST-2048</code>。突变相对野生型做对数似然比。2048 的模型读 2048 的词表。</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/prosst.png' | relative_url }}" alt="ProSST：结构量化与氨基酸–结构 token 解耦注意力">
  <figcaption>ProSST 在 Masked LM 目标下，将离散结构 token 与氨基酸序列联合建模，并采用解耦注意力。</figcaption>
</figure>
  <h2>效果</h2>
<p>这套检查点能直接做零样本突变评分，也能进 VenusFactory2 的流程。码本更小，留下的几何更少。码本更大，更难估稳。2048 是拿来开工的那个。</p>
  <h2>分析</h2>
<p>两句分开，是为了以后的消融还能问是序列还是几何在起作用。2025 年 4 月 ProteinGym Substitution 的领先来自 <a href="{{ '/zh/blogs/venusrem/' | relative_url }}">VenusREM</a>：在这个底座上又加了比对。ProSST 自己负责把结构变成词。</p>
  <h2>需要关注</h2>
<p>量化结构和加载模型要用同一套词表。分数是零样本的对数似然比，实验没有去更新权重。</p>
  <h2>未来启发</h2>
<p>局部结构一旦变成词，后面的模型就可以在同一套注意力里使用它，也可以再把进化信息加回去。词表大小本身还可以继续当作一个可调的分辨率。</p>
</section>

<section class="project-section">
  <h2>代码里怎么走</h2>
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
  <h2>引用</h2>
  <p>若使用 ProSST，请引用：</p>
  <div class="project-cite">
<pre><code>@inproceedings{li2024prosst,
  title={ProSST: Protein Language Modeling with Quantized Structure and Disentangled Attention},
  author={Li, Mingchen and Tan, Yang and Ma, Xinzhu and Zhong, Bozitao and Yu, Huiqun and Zhou, Ziyi and Ouyang, Wanli and Zhou, Bingxin and Tan, Pan and Hong, Liang},
  booktitle={Advances in Neural Information Processing Systems},
  year={2024}
}</code></pre>
  </div>
</section>
