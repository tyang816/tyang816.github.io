---
permalink: /zh/blogs/protloca/
title: "只靠几何做结构同源检测"
layout: default
project: protloca
section: overview
lang: zh-CN
alt_url: /blogs/protloca/
author_profile: true
description: 氨基酸身份在结构比对里不是“免费”信息。ProtLOCA 完全去掉序列类型嵌入，只靠旋转等变的主链几何，同时找回全局折叠和局部功能模体。
redirect_from:
- /zh/projects/protloca/
- /zh/pub/protloca/
- /zh/project/protloca/
---

<header class="project-hero">
  <p class="project-kicker">IEEE BIBM 2024 · 结构表示 · 同源检测</p>
  <h1>只靠几何做结构同源检测</h1>
  <p class="project-lede">
    氨基酸身份在结构比对里不是“免费”信息。ProtLOCA 完全去掉序列类型嵌入，只靠旋转等变的主链几何，同时找回全局折叠和局部功能模体。
  </p>
  <p class="project-authors">
    Yang Tan, Lirong Zheng, Bozitao Zhong, Liang Hong, Bingxin Zhou
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://doi.org/10.1109/BIBM62325.2024.10822035" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://arxiv.org/abs/2406.19755" target="_blank" rel="noopener noreferrer">arXiv</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/tyang816/ProtLOCA" target="_blank" rel="noopener noreferrer">代码</a>
  </div>
</header>

<p>
  在蛋白质表示学习里，给结构编码器加上氨基酸身份，通常被当成无害的默认做法。结构同源检测却不是这样：序列相似和结构相似会朝两个方向分开。序列已经漂得很远的蛋白可以保住同一个折叠，序列很近的蛋白也可以采取不同构象。
</p>
<p>
  同源模型在匹配时如果看得到氨基酸类型，序列一致性会悄悄主导表示，把检索从真正的几何等价上拉开。ProtLOCA 在 IEEE BIBM 2024 上展示，直接检验一个收窄的问题：当任务是结构同源时，嵌入序列信息是不是总会带来更好的表现？
</p>

<section class="project-section">
  <h2>纯主链几何，不带序列类型偏差</h2>
  <p>
    为了不让序列一致性压过结构匹配，ProtLOCA 完全去掉氨基酸类型嵌入，每条蛋白只通过主链邻域来表示。编码器做成旋转等变：把三维结构转一个角度，学到的表示也转同样的角度，几何匹配不随空间朝向改变。
  </p>
  <p>
    我们在两种不同的同源设定上评估这种只看几何的表示。它们回答的是根本不同的生物学问题，各自按自己的标准评，而不是混成一个分数：
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>评测机制</th>
          <th>基准 / 对象</th>
          <th>生物学问题</th>
          <th>为什么只看几何就够</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>全局匹配</td>
          <td>留出的 CATH-aligns</td>
          <td>「这两个结构域是不是同一个折叠？」</td>
          <td>比常见的序列和结构基线更快、更准地找回结构一致的结构域对。</td>
        </tr>
        <tr>
          <td>局部配对</td>
          <td>整体折叠不同、但共享一段功能片段的蛋白（例如一段 DNA 结合模体）</td>
          <td>「共享的功能片段在残基分辨率上位于哪里？」</td>
          <td>TM-align 这类全局叠合工具（以及整链 TM-score）优化的是端到端重叠，会漏掉嵌在发散折叠里的保守局部模体。</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p>
    无论是全局结构域检索，还是残基级的局部对应，纯主链几何在没有氨基酸类型嵌入时都站得住。对结构同源来说，把序列信息灌进去，并不会自动提高表现。
  </p>
</section>

<section class="project-section">
  <h2>用不用某种模态，取决于任务</h2>
  <p>
    ProtLOCA 的结论不是说序列信息在蛋白质建模里没有价值，而是再加一种模态应该跟着任务走，而不是跟着习惯走。折叠模型和突变效应预测器确实把氨基酸身份当作主要信号，因为残基化学驱动它们的目标。结构同源匹配问的是另一个问题：把几何单独拿出来，可以避开序列偏差，让全局折叠的找回和局部模体的对应都忠于三维形状。
  </p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>如果使用 ProtLOCA，请引用：</p>
  <div class="project-cite">
<pre><code>@inproceedings{tan2024protloca,
  title={Protein representation learning with sequence information embedding: Does it always lead to a better performance?},
  author={Tan, Yang and Zheng, Lirong and Zhong, Bozitao and Hong, Liang and Zhou, Bingxin},
  booktitle={2024 IEEE International Conference on Bioinformatics and Biomedicine (BIBM)},
  pages={233--239},
  year={2024},
  organization={IEEE}
}</code></pre>
  </div>
</section>
