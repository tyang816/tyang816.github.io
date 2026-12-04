---
permalink: /zh/blogs/protloca/
title: "同源检测只靠结构就站住了"
layout: default
project: protloca
section: overview
lang: zh-CN
alt_url: /blogs/protloca/
author_profile: true
description: ProtLOCA：仅结构的局部几何对齐，用于蛋白质同源检测（IEEE BIBM 2024）。
redirect_from:
- /zh/projects/protloca/
- /zh/pub/protloca/
- /zh/project/protloca/
---

<header class="project-hero">
  <p class="project-kicker">IEEE BIBM 2024</p>
  <h1>同源检测只靠结构就站住了</h1>
  <p class="project-lede">
    氨基酸类型在结构模型里通常被当成免费信息。做比对时它并不免费：不相似的序列可以共享折叠，相似的序列可以在结构上分开。ProtLOCA 把类型嵌入拿掉。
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

<section class="project-section" id="story">
  <h2>背景</h2>
<p>找同源的时候，人很容易把序列像不像当成结构像不像。这两件事会朝两边分开：序列已经差很远的蛋白可以共享同一个折叠，序列很像的蛋白可以在结构上走开。</p>
  <h2>为什么这么做</h2>
<p>匹配若能看见氨基酸类型，就会被拉向序列一致。ProtLOCA 把类型嵌入拿掉，只用骨架邻域。网络是旋转等变的，结构转一个角度，表示跟着转，匹配关系还在。</p>
  <h2>痛点和意义</h2>
<p>痛点是序列嵌入在对齐任务里会喧宾夺主。意义是回答一个具体的问题：做结构同源的时候，把序列信息嵌进去，是不是总会更好。</p>
  <h2>做了什么</h2>
<p>测试有两个。CATH 上的全局匹配，看结构一致的结构域对能否比常见的序列和结构基线恢复得更快、更准，留出集是 CATH-aligns。局部配对看残基级的对应，对象是整体折叠不同、却共享功能局部的蛋白，比如 DNA 结合模体。TM-align 给全局叠加打分，会把这种局部放过。</p>

  <h2>效果</h2>
<p>在这两项上，只用几何就完成了匹配。论文的题目把问题写在外面：嵌入序列信息是否总会带来更好的结果。这里的结果是，对结构同源这件事，不会。</p>
  <h2>分析</h2>
<p>全局测试回答“是不是同一个折叠”。局部测试回答“共享的那一块在哪里”。两个数不能互相代替。折叠模型和突变模型把氨基酸类型当信号，那是它们的任务。这项实验看的是匹配。</p>
  <h2>需要关注</h2>
<p>拿结果去讲的时候，先说你在讲全局还是局部。TM 分数回答的是整链叠得像不像。</p>
  <h2>未来启发</h2>
<p>表示学习里，“多给一种模态”需要看任务。同源检测可以坚持以几何为主。序列信息在别的任务里仍然是信号，换任务再决定加不加。</p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>若使用 ProtLOCA，请引用：</p>
  <div class="project-cite">
{% raw %}<pre><code>@inproceedings{tan2024protloca,
  title={Protein representation learning with sequence information embedding: Does it always lead to a better performance?},
  author={Tan, Yang and Zheng, Lirong and Zhong, Bozitao and Hong, Liang and Zhou, Bingxin},
  booktitle={2024 IEEE International Conference on Bioinformatics and Biomedicine (BIBM)},
  pages={233--239},
  year={2024},
  organization={IEEE}
}</code></pre>{% endraw %}
  </div>
</section>
