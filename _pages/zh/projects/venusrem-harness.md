---
permalink: /zh/blogs/venusrem-harness/
redirect_from:
- /zh/projects/venusrem-harness/
title: "突变分数大幅提高了，蛋白质模型没有再训练"
layout: default
project: venusrem-harness
section: overview
lang: zh-CN
alt_url: /blogs/venusrem-harness/
author_profile: true
description: VenusREM-Harness：免训练增强任意冻结蛋白质基础模型的适应度预测（arXiv:2609.34654）。
---

<header class="project-hero">
  <p class="project-kicker">适应度预测 · arXiv 2026</p>
  <h1>突变分数大幅提高了，蛋白质模型没有再训练</h1>
  <p class="project-lede">
    这是一种不需要重新训练蛋白质模型，就可以大幅度提高突变预测的方法。
  </p>
  <p class="project-authors">
    Yang Tan, Qijia Tian, Gangyu Sun, Bozitao Zhong, Mingchen Li, Yuanxi Yu, Nanqing Dong, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://arxiv.org/abs/2609.34654" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusREM-Harness" target="_blank" rel="noopener noreferrer">代码</a>
    <a class="project-btn project-btn--ghost" href="https://proteingym.org/benchmarks" target="_blank" rel="noopener noreferrer">ProteinGym</a>
  </div>
</header>

<p>
  这是一种不需要重新训练蛋白质模型，就可以大幅度提高突变预测的方法。
</p>
<p>
  突变预测做的是这件事。蛋白某个位置上的氨基酸换成另一个，模型给这次替换一个分数，分数高的排在前面。实验室按这个顺序决定先做哪些突变。我们让模型照常打分，再在分数上做一次调整。调整之后，排出来的顺序更接近实验结果。
</p>
<p>
  我们发现了一种现象。模型训练时看过很多蛋白序列，这些序列重叠很大，模型就记住了哪种氨基酸比较常见，并且把这份记忆写进每一个突变的分数。要改的那条蛋白属于一个家族。这个家族在某个位置上常用的氨基酸，常常和全体训练数据里最常见的不一样。
</p>
<p>
  家族的记录在多序列比对里。同一家族的蛋白对齐以后，一个位置是一列。数一数这一列里每种氨基酸出现多少次，就知道家族在这里的习惯。模型打分时不看这一列，只用训练时记下的印象。
</p>
<p>
  接着看到，模型有把握的位置和没把握的位置，该不该用这一列，是相反的。有把握的位置上，模型给出的高低已经和实验比较一致。家族频率加得太多，这个判断会被冲淡。没把握的位置上，几个氨基酸的分数差不多，模型分不出高低，分数更像训练数据里的平均印象。把这一列的频率加进去，排序会更接近实验。所以加多少，按模型在这个位置上有多不确定来定。
</p>
<p>
  结构决定这次加上去的调整留多少。蛋白是一团。埋在内部、周围结构清楚的氨基酸，换掉以后对折叠和活性的影响通常更实在，家族频率带来的调整就多留。露在表面，或者这个位置的结构测不准，局部误差大，同样的调整就少留。看的是两个量：结构有多可信，以及这个氨基酸有多露在外面。
</p>
<p>
  于是是三步。模型先打分。按不确定程度，把比对里这一列的氨基酸频率混进分数。再按埋得深不深、结构清不清楚，把这次调整缩小或保留。调整加在打分之后，序列模型、从结构反推序列的模型、本来就读结构的模型都能用。这三类一共 71 种设置，Spearman 都提高了。Spearman 衡量模型排出的顺序和实验排出的顺序有多像，1 是完全相同，0 是对不上。
</p>
<figure class="project-figure">
  <img src="{{ '/images/papers/venusrem-harness.png' | relative_url }}" alt="VenusREM-Harness 框架图" loading="lazy">
  <figcaption>模型先打分。这个位置上模型越不确定，就越多混入比对里该位置的氨基酸频率。再按结构是否可信、氨基酸是否露在外面，决定这次调整留多少。VenusREM2 是六个 ProSST 走完这三步后的平均。</figcaption>
</figure>
<p>
  我们在三个数据集上算 Spearman，是为了换不同的蛋白再验一次。ProteinGym 是公开的氨基酸替换实验。VenusMutHub 是另一批突变实验。VenusViroHub 是病毒蛋白。三个加起来 1,211 个实验，大约 310 万个测过的突变。71 种设置的 Spearman 平均提高 0.073。0.073 是这 71 种的平均数。
</p>
<p>
  一个模型走完上面三步，提高大概是这个量级。我们又让六个 ProSST 各走一遍。它们的分数有的整体偏大，有的整体偏小。直接平均，数字大的那个会把结果拽向自己，看不出谁排得更准。先把每个模型的分数改成离它自己的平均有多远，也就是 z-score，再平均。这个平均叫 VenusREM2。它在 ProteinGym 上的平均 Spearman 是 0.556，比当时最好的结果高 0.038。按功能、物种、比对里有多少条序列、测了多少个突变分开看，每一类都是第一。0.073 是一个模型调整后的平均提高。0.556 是六个模型对齐尺度之后再平均的结果。
</p>
<p>
  比对很浅的时候，一列里没几条序列，频率数出来不稳，混进去帮助不大。结构很差的时候，也分不清该多留还是少留。以前的 <a href="{{ '/zh/blogs/venusrem/' | relative_url }}">VenusREM</a> 把比对做进一个专门的打分模型，别的模型用不上。这次是打分之后再调整，已经训练好的模型都可以用。
</p>

<section class="project-section">
  <h2>引用</h2>
  <p>如果使用 VenusREM-Harness 或 VenusREM2，请引用：</p>
  <div class="project-cite">
{% raw %}<pre><code>@misc{tan2026venusremharness,
  title={A General Harness for Protein Foundation Model Fitness Prediction},
  author={Tan, Yang and Tian, Qijia and Sun, Gangyu and Zhong, Bozitao and Li, Mingchen and Yu, Yuanxi and Dong, Nanqing and Hong, Liang},
  year={2026},
  eprint={2609.34654},
  archivePrefix={arXiv},
  primaryClass={q-bio.QM},
  url={https://arxiv.org/abs/2609.34654}
}</code></pre>{% endraw %}
  </div>
</section>
