---
permalink: /zh/blogs/prosst/
title: "把局部蛋白质结构变成离散的语言词"
layout: default
project: prosst
section: overview
lang: zh-CN
alt_url: /blogs/prosst/
author_profile: true
description: ProSST 把局部三维几何量化成每个残基一个结构词，再用解耦注意力和氨基酸序列放在一起建模，让结构原生进入掩码语言模型的预训练。
redirect_from:
- /zh/projects/prosst/
- /zh/pub/prosst/
- /zh/project/prosst/
---

<header class="project-hero">
  <p class="project-kicker">NeurIPS 2024 · 序列–结构 · 掩码语言建模</p>
  <h1>把局部蛋白质结构变成离散的语言词</h1>
  <p class="project-lede">
    ProSST 把局部三维几何量化成每个残基一个结构词，再用解耦注意力和氨基酸序列放在一起建模，让结构原生进入掩码语言模型的预训练。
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

<p>
  多年以来，蛋白质语言模型只看见一级氨基酸字符串。三维结构进来时，通常是连续坐标，或者一块辅助图，接在一个为离散词建造的 Transformer 上。两种模态说的不是同一种语言，结构信息就很难直接进标准的掩码语言模型（MLM）预训练。
</p>
<p>
  ProSST 在 NeurIPS 2024 上展示，把局部几何变成词表，从而跨过这条缝。给定 PDB 或 AlphaFold 结构，结构量化器给每个残基分配一个离散词，和氨基酸序列一一对齐，于是同一个掩码语言模型可以在两路上联合预训练。
</p>

<section class="project-section">
  <h2>量化后的结构，和解耦注意力</h2>
  <p>
    ProSST 不把序列和结构过早融进一个缠在一起的嵌入，而是用解耦注意力让两路保持明确。序列模式和局部几何模式在层与层之间相互作用，同时仍然可分，下游消融可以直接问：是序列上下文还是三维几何推动了这次预测。
  </p>
  <p>
    量化器给出六种结构词表大小（20、128、512、1024、2048、4096），相当于局部几何的分辨率旋钮：码本更小，细的几何细节会被丢掉；码本更大，就更难估稳。在零样本突变任务上，<a href="https://huggingface.co/AI4Protein/ProSST-2048" target="_blank" rel="noopener noreferrer">ProSST-2048</a> 是建议的起点。
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>组件</th>
          <th>配置 / 细节</th>
          <th>在 ProSST 里的作用</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>结构量化器</td>
          <td>在 PDB 或 AlphaFold 模型上运行 <code>SSTPredictor</code>（<code>vocab_size</code>：20、128、512、1024、2048、4096）</td>
          <td>把局部三维邻域离散成每个残基一个结构词</td>
        </tr>
        <tr>
          <td>语言模型</td>
          <td>带解耦注意力的 MLM（默认：<code>AI4Protein/ProSST-2048</code>）</td>
          <td>联合建模氨基酸流和结构流，同时保持两者可分</td>
        </tr>
        <tr>
          <td>零样本打分</td>
          <td>相对野生型残基的对数似然比</td>
          <td>不做实验微调，直接给突变打分</td>
        </tr>
      </tbody>
    </table>
  </div>
  <figure class="project-figure">
    <img src="{{ '/images/papers/prosst.png' | relative_url }}" alt="ProSST 总览" loading="lazy">
    <figcaption>ProSST 总览。ProSST 在掩码语言模型目标和解耦注意力下，把离散结构词和氨基酸序列接在一起。</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>快速开始</h2>
  <p>
    量化输入结构时，词表大小必须和目标检查点训练时用的完全一致。例如 <code>structure_vocab_size=2048</code> 配 <code>AI4Protein/ProSST-2048</code>：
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
  <h2>给下游模型的结构感知底座</h2>
  <p>
    ProSST 的核心贡献，是把局部三维几何干净地放进离散词的预训练。这些预训练检查点本身就能在不做实验微调的情况下零样本给突变打分，并且直接接进 <a href="{{ '/zh/blogs/venusfactory2/' | relative_url }}">VenusFactory2</a> 的流程。
  </p>
  <p>
    同样重要的是，把局部结构变成分辨率可调的词，做出一个结构感知的底座，后来的方法可以在同一套注意力框架里往上加。例如 <a href="{{ '/zh/blogs/venusrem/' | relative_url }}">VenusREM</a> 就建在这个底座上，再加上检索到的进化比对，在 2025 年 4 月的 ProteinGym Substitution 上取得领先。
  </p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>如果使用 ProSST，请引用：</p>
  <div class="project-cite">
<pre><code>@inproceedings{li2024prosst,
  title={ProSST: Protein Language Modeling with Quantized Structure and Disentangled Attention},
  author={Li, Mingchen and Tan, Yang and Ma, Xinzhu and Zhong, Bozitao and Yu, Huiqun and Zhou, Ziyi and Ouyang, Wanli and Zhou, Bingxin and Tan, Pan and Hong, Liang},
  booktitle={Advances in Neural Information Processing Systems},
  year={2024}
}</code></pre>
  </div>
</section>
