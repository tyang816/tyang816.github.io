---
permalink: /zh/blogs/venusrem/
title: "检索到的多序列比对大幅改写了突变分数"
layout: default
project: venusrem
section: overview
lang: zh-CN
alt_url: /blogs/venusrem/
author_profile: true
description: VenusREM：检索增强的突变效应预测（ISMB/ECCB 2025 / Bioinformatics）。
redirect_from:
- /zh/projects/venusrem/
- /zh/pub/venusrem/
- /zh/project/venusrem/
---

<header class="project-hero">
  <p class="project-kicker">ISMB/ECCB 2025 · Bioinformatics</p>
  <h1>检索到的多序列比对大幅改写了突变分数</h1>
  <p class="project-lede">
    同一个脚本里的对照是 alpha 设为 0，剩下的是不带 MSA 的 ProSST 式分数。2025 年 4 月，完整的 VenusREM 在 ProteinGym Substitution 上排第一。
  </p>
  <p class="project-authors">
    Yang Tan, Ruilin Wang, Banghao Wu, Liang Hong, Bingxin Zhou
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://academic.oup.com/bioinformatics/article/41/Supplement_1/i401/8199374" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusREM" target="_blank" rel="noopener noreferrer">代码</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/datasets/AI4Protein/VenusREM" target="_blank" rel="noopener noreferrer">数据集</a>
    <a class="project-btn project-btn--ghost" href="{{ '/blogs/venusrem/leaderboard/' | relative_url }}">排行榜</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>背景</h2>
<p>序列和结构已经能给突变打分。ProtSSN 走几何，不比对。ProSST 把局部结构变成词，再和序列一起建模。实验室里常常还躺着一份很深的多序列比对，里面是这个家族在每个位点上的计数。那份计数当时还没写进分数。</p>
  <h2>为什么这么做</h2>
<p>零样本的设定保持不变，实验不用来微调。把比对作为分数里的一项加进去，再用同一个脚本把它关掉。两次运行的差，就是比对带来的那一项。</p>
  <h2>痛点和意义</h2>
<p>痛点是深的进化信息闲着，模型却只靠单条序列和一份结构做决定。意义是让“有比对”和“没比对”成为同一次计算里可以对比的两个分数，湿实验前的排序也能走这条路。</p>
  <h2>做了什么</h2>
<p>输入是野生型序列、一份靠得住的结构、结构 token、比对和突变表。比对来自对 UniRef100 的 JackHMMER，做成 EVCouplings 的 <code>a2m</code>，或者用 ColabFold 的 <code>a3m</code>。结构 token 由 <code>get_struc_seq.py</code> 产生。突变表来自实验，或由 <code>get_sav.py</code> 生成全部单位点。<code>compute_fitness.py</code> 写出分数。<code>--alpha 0</code> 关掉 MSA 重加权，剩下 ProSST 式的分数。预处理好的 ProteinGym v1 在 <a href="https://huggingface.co/datasets/AI4Protein/VenusREM" target="_blank" rel="noopener noreferrer">数据集</a>里。</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/venusrem.png' | relative_url }}" alt="VenusREM 概览图" loading="lazy">
  <figcaption>VenusREM 将 PLM logits 与检索到的 MSA 上下文融合，用于零样本适应度预测。</figcaption>
</figure>
  <h2>效果</h2>
<p>2025 年 4 月，带上比对的完整分数在 ProteinGym Substitution 上排第一。汇总用的是 ProteinGym 的偏差校正协议。线上榜会继续变，这张快照停在那个日期。</p>
  <h2>分析</h2>
<p>同一个脚本里的开关把检索单独留了出来。领先来自比对写进分数之后，和“换了一个完全不同的方法所以赢了”是两种叙述。比对很浅的时候，这条路上该换 <a href="{{ '/zh/blogs/protssn/' | relative_url }}">ProtSSN</a>，那个模型就是为没有比对准备的。</p>
  <h2>需要关注</h2>
<p>结构要靠得住。坏的折叠会让结构 token 看起来很自信。引用名次时带上 2025 年 4 月，并让读者到 ProteinGym 上看现在的榜。<a href="{{ '/zh/blogs/venusrem/leaderboard/' | relative_url }}">排行榜页</a>放了家族内部的对照。</p>
  <h2>未来启发</h2>
<p>比对可以作为一项，从单个打分器里再拿出来，套到别的冻结模型上。这就是后来的 <a href="{{ '/zh/blogs/venusrem-harness/' | relative_url }}">VenusREM-Harness</a>。深比对存在的时候用它，浅的时候退回几何。</p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>若使用 VenusREM，请引用：</p>
  <div class="project-cite">
<pre><code>@article{tan2025venusrem,
    author = {Tan, Yang and Wang, Ruilin and Wu, Banghao and Hong, Liang and Zhou, Bingxin},
    title = {From high-throughput evaluation to wet-lab studies: advancing mutation effect prediction with a retrieval-enhanced model},
    journal = {Bioinformatics},
    volume = {41},
    number = {Supplement_1},
    pages = {i401-i409},
    year = {2025},
    doi = {10.1093/bioinformatics/btaf189}
}</code></pre>
  </div>
</section>
