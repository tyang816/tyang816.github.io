---
permalink: /zh/blogs/venusrar/
title: "生物物理推理大幅改写了已经排好的突变"
layout: default
project: venusrar
section: overview
lang: zh-CN
alt_url: /blogs/venusrar/
author_profile: true
description: VenusRAR（Rank-and-Reason）：多智能体协作的零样本蛋白质突变预测（arXiv:2602.00197）。
redirect_from:
- /zh/projects/venusrar/
- /zh/pub/venusrar/
- /zh/project/venusrar/
---

<header class="project-hero">
  <p class="project-kicker">智能体 · arXiv 2026</p>
  <h1>生物物理推理大幅改写了已经排好的突变</h1>
  <p class="project-lede">
    排序阶段把 Spearman 从约 0.518 推到约 0.551。推理阶段改的是短名单：ProteinGym-DMS99 的 Top-5 命中率最高提高约 367%。
  </p>
  <p class="project-authors">
    Yang Tan<sup>*</sup>, Yuanxi Yu<sup>*</sup>, Can Wu, Bozitao Zhong, Mingchen Li, Guisheng Fan, Jiankang Zhu, Yafeng Liang, Nanqing Dong, Liang Hong
    <br><span style="font-size:0.9em;">（* 共同一作）</span>
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://arxiv.org/abs/2602.00197" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusRAR" target="_blank" rel="noopener noreferrer">代码</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>背景</h2>
<p>突变打分器会给整库一个相关很高的排序。真到要下单的时候，名单顶部仍可能是一个埋得很深、换得很大的氨基酸。相关是对所有突变一起算的。你这周会合成的那十个，是另一份很短的名单。</p>
  <h2>为什么这么做</h2>
<p>所以把这件事拆成两段。先用一组蛋白质语言模型把整库排好。再让一个小组拿着几何和堆积，去看这份名单的顶部，并把理由写出来。前一段回答“谁整体更靠前”，后一段回答“这几个值不值得做”。</p>
  <h2>痛点和意义</h2>
<p>痛点是高分和可做之间还有一道人工审查，慢，而且每个人的标准不一样。意义是把这道审查写成可以重复的第二阶段，短名单上的命中和整库上的相关就不再挤在同一个数字里。</p>
  <h2>做了什么</h2>
<p>排序阶段由计算专家和虚拟生物学家汇总上下文相关的模型信号。推理阶段由智能体小组对照几何和结构约束做链式推理。<a href="{{ '/zh/blogs/venusrem/' | relative_url }}">VenusREM</a>、<a href="{{ '/zh/blogs/prosst/' | relative_url }}">ProSST</a> 和 <a href="{{ '/zh/blogs/protssn/' | relative_url }}">ProtSSN</a> 给前一阶段提供信号。这一圈也可以从 <a href="{{ '/zh/blogs/venusfactory2/' | relative_url }}">VenusFactory2</a> 走。</p>

  <h2>效果</h2>
<p>ProteinGym 上，排序阶段的 Spearman 约 0.551，此前 VenusREM 一级的基线约 0.518。ProteinGym-DMS99 上，推理阶段把 Top-5 命中率最高提高约 367%。Cas12i3 上测了 30 个突变，14 个阳性，46.7%，其中有 4.23 倍和 5.05 倍的活性。</p>
  <h2>分析</h2>
<p>0.551 是整库排得更整齐。367% 是短名单顶部更常打中。两个数描述两段工作。湿实验则是一条核酸酶上的一轮：短名单里出现了真实的活性提高，30 个设计能看出这一轮的密度。</p>
  <h2>需要关注</h2>
<p>讲结果时先说你在说哪一段。整库用 Spearman。准备合成的那几个用命中率。Cas12i3 的倍数属于这一轮实验。</p>
  <h2>未来启发</h2>
<p>排序模型和结构约束可以分工。以后的系统可以把“整库有多准”和“这五个做不做”做成前后两步，并把第二步的几何理由留下来，给下一轮实验看。</p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <div class="project-cite">
{% raw %}<pre><code>@misc{tan2026venusrar,
  title={Rank-and-Reason: Multi-Agent Collaboration Accelerates Zero-Shot Protein Mutation Prediction},
  author={Tan, Yang and Yu, Yuanxi and Wu, Can and Zhong, Bozitao and Li, Mingchen and Fan, Guisheng and Zhu, Jiankang and Liang, Yafeng and Dong, Nanqing and Hong, Liang},
  year={2026},
  eprint={2602.00197},
  archivePrefix={arXiv},
  primaryClass={q-bio.QM},
  url={https://arxiv.org/abs/2602.00197}
}</code></pre>{% endraw %}
  </div>
</section>
