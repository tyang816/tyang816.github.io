---
permalink: /zh/blogs/venusx/
title: "把家族识别和细粒度蛋白功能拆开"
layout: default
project: venusx
section: overview
lang: zh-CN
alt_url: /blogs/venusx/
author_profile: true
description: VenusX 在残基、片段和配对三个尺度上评测蛋白质功能，并把混家族识别和跨家族泛化明确拆开。
seo_title: "VenusX：蛋白质细粒度功能理解基准与 ICLR 2026 榜单 | 谭扬"
seo_description: "VenusX 是 ICLR 2026 蛋白质细粒度功能理解基准，覆盖残基、片段和配对任务，并区分混家族识别与跨家族泛化。"
keywords:
  - VenusX
  - 蛋白质功能预测
  - 细粒度蛋白功能
  - 蛋白质基准
  - 残基注释
  - 片段分类
  - ICLR 2026
  - protein function prediction
  - protein benchmark
redirect_from:
- /zh/projects/venusx/
- /zh/pub/venusx/
- /zh/project/venusx/
---

<header class="project-hero">
  <p class="project-kicker">ICLR 2026</p>
  <h1>把家族识别和细粒度蛋白功能拆开</h1>
  <p class="project-lede">
    模型可以给整条蛋白标对标签，却完全找不到催化残基。VenusX 在残基、片段和配对三个尺度上评测蛋白质功能，并把混家族识别和跨家族泛化明确拆开。
  </p>
  <p class="project-authors">
    Yang Tan, Wenrui Gou, Bozitao Zhong, Huiqun Yu, Liang Hong, Bingxin Zhou
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://openreview.net/forum?id=zcmL592XRG" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusX" target="_blank" rel="noopener noreferrer">代码</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/collections/AI4Protein/venusx-dataset" target="_blank" rel="noopener noreferrer">数据集</a>
    <a class="project-btn project-btn--ghost" href="{{ '/blogs/venusx/' | relative_url }}#leaderboard">排行榜</a>
  </div>
</header>

<p>
  常规的蛋白质功能基准通常给整条多肽链一个标签。在这种设定下，模型只要认出序列属于哪个同源家族就能拿到高分，即使完全指不出驱动化学反应的催化残基。生物学上，功能很少均匀地铺在整条链上；它落在特定的活性位点、保守片段，或局部结构匹配上。
</p>
<p>
  基准把这些不同能力收成一个头条平均分时，记住家族就会掩盖很差的局部迁移。VenusX 按更细的生物学尺度和明确的泛化划分把功能评测拆开，给家族识别、局部迁移和配对匹配各自留下可解释的测量。
</p>

<section class="project-section">
  <h2>三个生物学尺度，两种泛化机制</h2>
  <p>
    VenusX 沿着两条轴拆开功能理解：空间粒度和家族重叠。
  </p>
  <ul>
    <li><strong>残基级任务</strong>检验模型能不能定位精确的生化特征：活性位点、结合位点、保守位点、模体和结构域。</li>
    <li><strong>片段级任务</strong>（MF50，片段多分类划分）评估一段局部序列承担什么功能角色。</li>
    <li><strong>配对相似性任务</strong>问两段局部片段（F50）或两条完整蛋白（P50）在功能上有多接近，不要求模型说出明确的类别标签。</li>
  </ul>
  <p>
    这些设定里，数据划分用来隔离测试蛋白的家族在训练时是否已经见过：混家族划分让训练集和测试集共享家族，跨家族划分则让测试家族与训练严格不相交。每个数据集的名字直接写明任务、注释和划分。例如 <code>VenusX_Res_Act_MF50</code> 表示残基级（Res）、活性位点（Act）、按 50% 片段相似度聚类的混家族评测。注释主要整理自 InterPro，结合位点和表位子集再由 BioLiP 和 SAbDab 补充。完整结果发在<a href="{{ '/blogs/venusx/' | relative_url }}#leaderboard">排行榜</a>页。
  </p>
  <figure class="project-figure">
    <img src="{{ '/images/papers/venusx.png' | relative_url }}" alt="VenusX 框架" loading="lazy">
    <figcaption>VenusX 框架。VenusX 在混家族和跨家族两种划分下，评测残基级定位、片段级多分类，以及配对相似性匹配上的细粒度功能理解。</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>划分揭示的模型差异</h2>
  <p>
    把泛化机制分开，会露出一条在合并平均里消失的清晰架构分界：
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>评测机制</th>
          <th>领先模型</th>
          <th>是什么在起作用</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>混家族残基任务</td>
          <td>Ankh、ESM2（序列模型）</td>
          <td>同源家族仍留在训练集里时，基于序列的家族识别承担了大部分信号。</td>
        </tr>
        <tr>
          <td>跨家族残基任务与片段 MF50</td>
          <td>SaProt（结构感知模型）</td>
          <td>共享家族被拿走之后，局部功能迁移必须依靠结构上下文。</td>
        </tr>
        <tr>
          <td>F50 活性位点匹配</td>
          <td>ESM-IF、Foldseek（逆折叠与结构比对）</td>
          <td>跨蛋白匹配局部催化环境时，直接的几何和结构对应占主导。</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p>
    混家族和跨家族划分测的是根本不同的能力，把它们平均在一起会抹掉这条边界。直接从数据集名字里读出划分，并且只在同一栏里比较模型，才能避免把记住家族误当成局部机制上的迁移。
  </p>
</section>

<section class="project-section">
  <h2>不同能力用不同的尺子</h2>
  <p>
    蛋白质基础模型的进展更好诊断，是在「模型认出家族了吗？」和「它找到执行化学反应的残基了吗？」分开报告的时候。VenusX 提供的就是这组基准尺子，让这些能力在架构演进时仍然分开。
  </p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>如果使用 VenusX，请引用：</p>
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
