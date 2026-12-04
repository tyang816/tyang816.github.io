---
permalink: /zh/blogs/peta/
title: "子词大幅改变了蛋白质模型带到下游的东西"
layout: default
project: peta
section: overview
lang: zh-CN
alt_url: /blogs/peta/
author_profile: true
description: PETA：子词分词对蛋白质迁移学习下游应用影响的系统评估（Journal of Cheminformatics 2024）。
redirect_from:
- /zh/projects/peta/
- /zh/pub/peta/
- /zh/project/peta/
---

<header class="project-hero">
  <p class="project-kicker">Journal of Cheminformatics 2024</p>
  <h1>子词大幅改变了蛋白质模型带到下游的东西</h1>
  <p class="project-lede">
    一个氨基酸一个 token 是一种选择。它让词表小、序列长。PETA 用每个残基一个 token 的基线，去对 BPE 和 Unigram，词表从 50 到 3200，其余配方大致不动。
  </p>
  <p class="project-authors">
    Yang Tan, Mingchen Li, Ziyi Zhou, Pan Tan, Huiqun Yu, Guisheng Fan, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://link.springer.com/article/10.1186/s13321-024-00884-3" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/mingchen-li/ProteinPretraining" target="_blank" rel="noopener noreferrer">代码</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>背景</h2>
<p>蛋白质语言模型几乎都把一个氨基酸当成一个 token。词表很小，一条长蛋白就是很长的上下文，模型每次预测一个残基。自然语言里，子词会把常见片段并成一个单位，序列变短，预测的东西也变了。</p>
  <h2>为什么这么做</h2>
<p>把这个选择拿到蛋白质上，并且把别的因素按住。结构和预训练预算大致不动，只改变分词：每个残基一个 token，或者 BPE，或者 Unigram，词表从 50 到 3200。</p>
  <h2>痛点和意义</h2>
<p>痛点是“一个残基一个 token”被当成默认，很少有人在同一套训练下看它和子词差在哪里。意义是迁移到下游任务时，压缩序列和预测单位的变化可以被单独看见。</p>
  <h2>做了什么</h2>
<p>基线是 <code>AI4Protein/deep_base</code>，词表 33。BPE 和 Unigram 是 <code>deep_bpe_*</code> 和 <code>deep_unigram_*</code>。例子 <code>MSLGAKPFGEKKFIEIKGRRM</code> 在 3200 的 BPE 下变成 <code>M SLG AK PF GE KK FI EI KG RR M</code>。微调用 <code>peta/train.py</code>，池化、精度、骨架是否更新，在不同词表之间保持一致。数据包在 <a href="https://github.com/mingchen-li/ProteinPretraining" target="_blank" rel="noopener noreferrer">ProteinPretraining</a>。</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/peta.png' | relative_url }}" alt="PETA：蛋白质迁移学习中的子词分词" loading="lazy">
  <figcaption>PETA 在匹配的预训练与微调协议下，比较逐残基与子词蛋白质分词器。</figcaption>
</figure>
  <h2>效果</h2>
<p>在这组对齐的条件下，压缩和下游迁移一起变化，而且随任务和词表大小变的方式不同。没有一种分词在所有下游任务上都领先。</p>
  <h2>分析</h2>
<p>词表 50 把序列压得很短，预测单位经常比一个残基长。词表 3200 又接近把很多残基各自还成一个 token。所以“用了子词”这句话要带上大小。开关若随词表一起变，表里看到的就混进了训练配方。</p>
  <h2>需要关注</h2>
<p>选检查点时，分词器和模型一起换。3200 的模型读的是 3200 的切分。</p>
  <h2>未来启发</h2>
<p>蛋白质预训练里，token 的定义会跟着任务走。以后可以按任务去选分辨率：要短上下文，用更强的合并；要残基级的决定，回到更细的词表。PETA 把这张对照留了下来。</p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>若使用 PETA，请引用：</p>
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
