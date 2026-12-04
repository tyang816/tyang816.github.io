---
permalink: /zh/blogs/protssn/
title: "活性和热稳定性在完全没有比对的情况下被预测出来"
layout: default
project: protssn
section: overview
lang: zh-CN
alt_url: /blogs/protssn/
author_profile: true
description: ProtSSN：面向生物活性与热稳定性的语义–几何蛋白质编码（eLife 2025）。
redirect_from:
- /zh/projects/protssn/
- /zh/pub/protssn/
- /zh/project/protssn/
---

<header class="project-hero">
  <p class="project-kicker">eLife 2025 · 序列–结构 · 零样本</p>
  <h1>活性和热稳定性在完全没有比对的情况下被预测出来</h1>
  <p class="project-lede">
    如果全是比对在起作用，没有 MSA 的模型会掉下去。ProtSSN 就是这个模型。2023 年 12 月的集成快照在 ProteinGym 上 Spearman 约 0.449，而且不用 MSA。
  </p>
  <p class="project-authors">
    Yang Tan, Bingxin Zhou, Lirong Zheng, Guisheng Fan, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://elifesciences.org/articles/98033" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/ProtSSN" target="_blank" rel="noopener noreferrer">代码</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/tyang816/ProtSSN" target="_blank" rel="noopener noreferrer">模型</a>
    <a class="project-btn project-btn--ghost" href="{{ '/blogs/protssn/leaderboard/' | relative_url }}">排行榜</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>背景</h2>
<p>突变效应的很多分数，骨子里是比对统计：这个位点在家族里很少出现这种氨基酸，分数就低。没有深比对的蛋白，或者来不及做比对的时候，这条路就停了。</p>
  <h2>为什么这么做</h2>
<p>于是做一个完全不看比对的模型，看几何本身能不能撑住活性和热稳定性的排序。序列语义用 ESM2，几何用局部 Cα 图上的 EGNN。训练时在 CATH 结构域上做去噪，让网络同时根据序列上下文和三维邻居把氨基酸认回来。</p>
  <h2>痛点和意义</h2>
<p>痛点是比对深浅决定了你能不能开工。意义是结构已经在手的时候，单位点突变可以先排一版，定向进化的早期筛选不用等同源搜索。</p>
  <h2>做了什么</h2>
<p>邻域 k 取 10、20 或 30，隐藏维取 512、768 或 1280，一共九个检查点。单模型默认 <code>k20_h512</code>。推理输入是一份野生型 PDB 和一张突变表，分数是对数似然比。<code>zeroshot_predict.py</code> 打一个模型，<code>--use_ensemble</code> 打九个。没有实验数据时，<code>src/build_sav.py</code> 先把单位点库建出来。权重在 <a href="https://huggingface.co/tyang816/ProtSSN" target="_blank" rel="noopener noreferrer">Hugging Face</a>。</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/protssn.png' | relative_url }}" alt="ProtSSN：序列–结构融合的零样本蛋白质工程">
  <figcaption>ProtSSN 将 ESM2 序列编码器与 EGNN 结构适配器耦合，端到端完成零样本适应度预测。</figcaption>
</figure>
  <h2>效果</h2>
<p>2023 年 12 月的 README 快照里，九模型集成在 ProteinGym v1.0 上 Spearman 约 0.449。这是没有 MSA 的结果。稳定性那边还评了 DTm 和 DDG，表在论文里。后来同一批检查点进了 CytoTape 的单体设计、VenusMutHub 的小规模实验打分，以及 VenusFactory2。</p>
  <h2>分析</h2>
<p>0.449 是九个模型一起打出来的快照，单模型从 <code>k20_h512</code> 出发。几何单独已经能把突变排到有竞争力的位置。等 <a href="{{ '/zh/blogs/venusrem/' | relative_url }}">VenusREM</a> 把深比对加回去，Substitution 榜再往上走。两件事叠在一起：没有比对也能做，有深比对还能再涨。</p>
  <h2>需要关注</h2>
<p>有结构、没有深比对，用 ProtSSN。希望结构是整段 Transformer 里的词，用 <a href="{{ '/zh/blogs/prosst/' | relative_url }}">ProSST</a>。比对很深而且要写进分数，用 VenusREM。DTm 和 DDG 的数看论文，和 0.449 这个 DMS 集成快照分开。</p>
  <h2>未来启发</h2>
<p>结构可以成为突变排序的一条独立通路，比对是后来加上去的增强。早期筛选可以先走几何，比对到了再交给检索增强的分数。</p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>
    Tan et al. Semantical and geometrical protein encoding toward enhanced bioactivity and thermostability.
    <em>eLife</em> 2025;13:RP98033.
  </p>
  <div class="project-cite">
<pre><code>@article{tan2025protssn,
  article_type = {journal},
  title = {Semantical and geometrical protein encoding toward enhanced bioactivity and thermostability},
  author = {Tan, Yang and Zhou, Bingxin and Zheng, Lirong and Fan, Guisheng and Hong, Liang},
  editor = {Koo, Peter and Cui, Qiang},
  volume = 13,
  year = 2025,
  month = {may},
  pub_date = {2025-05-02},
  pages = {RP98033},
  citation = {eLife 2025;13:RP98033},
  doi = {10.7554/eLife.98033},
  url = {https://doi.org/10.7554/eLife.98033},
  journal = {eLife},
  issn = {2050-084X},
  publisher = {eLife Sciences Publications, Ltd},
}</code></pre>
  </div>
</section>
