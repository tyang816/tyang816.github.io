---
permalink: /zh/blogs/venusx/
title: "蛋白质功能被大规模拆开，按残基、片段和结构域测试"
layout: default
project: venusx
section: overview
lang: zh-CN
alt_url: /blogs/venusx/
author_profile: true
description: VenusX：解锁蛋白质细粒度功能理解（ICLR 2026）。
redirect_from:
- /zh/projects/venusx/
- /zh/pub/venusx/
- /zh/project/venusx/
---

<header class="project-hero">
  <p class="project-kicker">ICLR 2026</p>
  <h1>蛋白质功能被大规模拆开，按残基、片段和结构域测试</h1>
  <p class="project-lede">
    整条蛋白的标签可以看起来没问题，催化残基却是错的。VenusX 在共享家族和不共享家族的划分上，分别给残基、片段和配对打分。
  </p>
  <p class="project-authors">
    Yang Tan, Wenrui Gou, Bozitao Zhong, Huiqun Yu, Liang Hong, Bingxin Zhou
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://openreview.net/forum?id=zcmL592XRG" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusX" target="_blank" rel="noopener noreferrer">代码</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/collections/AI4Protein/venusx-dataset" target="_blank" rel="noopener noreferrer">数据集</a>
    <a class="project-btn project-btn--ghost" href="{{ '/blogs/venusx/leaderboard/' | relative_url }}">排行榜</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>背景</h2>
<p>很多蛋白质基准给整条蛋白一个标签。模型可以把家族认对，催化残基却标错。功能在生物学里经常发生在一个位点、一段序列，或者两段对得上的局部，而不是整条链的一个分类号。</p>
  <h2>为什么这么做</h2>
<p>所以评测也按这个尺度拆开。残基上看是不是活性位点、结合位点、保守位点、模体或结构域。片段上给一段序列一个角色。配对时不要求说出功能名称，只问两段在功能上有多近。划分再把“家族还在不在训练集里”单独拿出来。</p>
  <h2>痛点和意义</h2>
<p>痛点是一个平均准确率会把这些能力拌在一起。模型可以靠记住家族拿到高分，看起来像懂了功能。意义是让局部迁移、家族识别和局部匹配各自留下一个数，以后改模型就知道改的是哪一种能力。</p>
  <h2>做了什么</h2>
<p>VenusX 按任务、注释和划分来命名数据。名字 <code>VenusX_Res_Act_MF50</code> 是残基级、活性位点、混家族，并按 50% 片段相似度聚类。跨家族划分让训练和测试的家族不相交。混家族则两侧都有同一批家族。MF50 是片段多分类。F50 和 P50 是片段级和蛋白级的配对。注释主要来自 InterPro，一部分结合位点和表位来自 BioLiP 和 SAbDab。表在<a href="{{ '/zh/blogs/venusx/leaderboard/' | relative_url }}">排行榜页</a>。</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/venusx.png' | relative_url }}" alt="VenusX：残基、片段与成对功能任务框架" loading="lazy">
  <figcaption>VenusX 在残基、片段与成对相似性设定下评估细粒度功能理解。</figcaption>
</figure>
  <h2>效果</h2>
<p>难的跨家族残基任务和片段 MF50 上，SaProt 这类结构感知模型领先。更容易的混家族残基任务上，Ankh 和 ESM2 这类序列模型领先。F50 活性位点配对上，ESM-IF 和 Foldseek 领先。</p>
  <h2>分析</h2>
<p>这个格局和划分是对齐的。家族还在训练划分里，序列模型认出家族就够了。家族被拿走之后，结构在做局部迁移。配对问的是局部是否对得上，结构和比对方法就到前面来。把跨家族和混家族平均成一个“功能分数”，这条线就看不见了。</p>
  <h2>需要关注</h2>
<p>读任何一个数之前，先读数据集名字里的划分。同一栏里再比模型。跨家族的数和混家族的数回答的是两件不同的事。</p>
  <h2>未来启发</h2>
<p>以后的蛋白质模型可以把“认家族”和“找到起化学反应的那几个残基”分开报告。VenusX 留下的就是这组可以分开看的尺子。</p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>若使用 VenusX，请引用：</p>
  <div class="project-cite">
{% raw %}<pre><code>@inproceedings{tan2026venusx,
   title={{VenusX}: Unlocking Fine-Grained Functional Understanding of Proteins},
   author={Yang Tan and Wenrui Gou and Bozitao Zhong and Huiqun Yu and Liang Hong and Bingxin Zhou},
   booktitle={The Fourteenth International Conference on Learning Representations},
   year={2026},
   url={https://openreview.net/forum?id=zcmL592XRG}
}</code></pre>{% endraw %}
  </div>
</section>
