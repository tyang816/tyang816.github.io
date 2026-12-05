---
permalink: /zh/blogs/protssn/
title: "不靠比对，预测生物活性与热稳定性"
layout: default
project: protssn
section: overview
lang: zh-CN
alt_url: /blogs/protssn/
author_profile: true
mathjax: true
description: ProtSSN 把 ESM2 的序列语义和等变三维几何接在一起，在完全不用 MSA 的情况下给突变打分。只要结构在手，2023 年 12 月的九模型快照在 ProteinGym v1.0 上 Spearman 约 0.449。
redirect_from:
- /zh/projects/protssn/
- /zh/pub/protssn/
- /zh/project/protssn/
---

<header class="project-hero">
  <p class="project-kicker">eLife 2025 · 序列–结构 · 零样本</p>
  <h1>不靠比对，预测生物活性与热稳定性</h1>
  <p class="project-lede">
    ProtSSN 把 ESM2 的序列语义和等变三维几何接在一起，在完全不用 MSA 的情况下给突变打分。只要结构在手，2023 年 12 月的九模型快照在 ProteinGym v1.0 上 Spearman 约 0.449。
  </p>
  <p class="project-authors">
    Yang Tan, Bingxin Zhou, Lirong Zheng, Guisheng Fan, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://elifesciences.org/articles/98033" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/ProtSSN" target="_blank" rel="noopener noreferrer">代码</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/tyang816/ProtSSN" target="_blank" rel="noopener noreferrer">模型</a>
    <a class="project-btn project-btn--ghost" href="{{ '/blogs/protssn/leaderboard/' | relative_url }}">排行榜</a>
    <a class="project-btn project-btn--ghost" href="https://proteingym.org/benchmarks" target="_blank" rel="noopener noreferrer">ProteinGym</a>
  </div>
</header>

<p>
  很多零样本突变打分器，本质上是比对统计：某个氨基酸在同源家族的这个位点上很少出现，分数就下降。这对采样很深的家族很有效，但孤儿蛋白、工程骨架，或者来不及做深度多序列比对（MSA）的快速筛选，就会失效。比对深度一旦卡住整条流程，定向进化还没开始就停住了。
</p>
<p>
  ProtSSN 问的是一个直接的问题：如果模型根本不看比对，单靠序列语义和局部三维几何，能不能给生物活性和热稳定性排序？ProtSSN 用 ESM2 负责序列语义，用等变图神经网络（EGNN）作用在局部 $C_\alpha$ 结构图上。它在 CATH 结构域上做氨基酸去噪训练，从序列上下文和三维空间邻居一起恢复被遮住的残基身份。野生型结构一到手，单点突变就可以马上排序，不用等同源搜索做完。
</p>

<section class="project-section">
  <h2>检查点与推理流水线</h2>
  <p>
    ProtSSN 在 <a href="https://huggingface.co/tyang816/ProtSSN" target="_blank" rel="noopener noreferrer">Hugging Face</a> 上放出九个预训练检查点，覆盖三种邻域大小（$k \in \{10, 20, 30\}$）和三种隐藏维度（$h \in \{512, 768, 1280\}$），单模型默认是 <code>k20_h512</code>。给定野生型 PDB 和突变表，模型用对数似然比给每个变体打分：
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>组件</th>
          <th>入口 / 资源</th>
          <th>在流水线中的作用</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>预训练权重</td>
          <td>Hugging Face 上的 9 个检查点（$k = 10/20/30 \times h = 512/768/1280$）</td>
          <td>单模型默认是 <code>k20_h512</code></td>
        </tr>
        <tr>
          <td>文库生成</td>
          <td><code>src/build_sav.py</code></td>
          <td>没有实验表时，枚举全部单点替换</td>
        </tr>
        <tr>
          <td>单模型打分</td>
          <td><code>zeroshot_predict.py</code></td>
          <td>由野生型 PDB 和突变表计算零样本对数似然比</td>
        </tr>
        <tr>
          <td>集成打分</td>
          <td><code>zeroshot_predict.py --use_ensemble</code></td>
          <td>把九个检查点的预测汇总起来</td>
        </tr>
      </tbody>
    </table>
  </div>
  <figure class="project-figure">
    <img src="{{ '/images/papers/protssn.png' | relative_url }}" alt="ProtSSN 总览" loading="lazy">
    <figcaption>ProtSSN 总览。ProtSSN 把 ESM2 序列编码器和作用在局部 $C_\alpha$ 图上的 EGNN 结构适配器接在一起，做端到端、不比对的零样本适应度预测。</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>基准，以及后来被怎么用</h2>
  <p>
    在 2023 年 12 月的 README 快照里，九模型 ProtSSN 集成在 <a href="https://proteingym.org/benchmarks" target="_blank" rel="noopener noreferrer">ProteinGym</a> v1.0 上 Spearman 约 0.449，完全不用 MSA。深度突变扫描之外，热稳定性另外在 $\Delta T_m$ 和 $\Delta\Delta G$ 基准上评过（完整结果在 eLife 论文里，和 ProteinGym DMS 集成快照不是同一个数）。
  </p>
  <p>
    推理只依赖一份结构，开箱就能跑，不用先做比对预处理。同一批预训练检查点因此直接进了下游流程：CytoTape 的单体再设计、VenusMutHub 的小规模实验打分，以及 <a href="{{ '/zh/blogs/venusfactory2/' | relative_url }}">VenusFactory2</a> 里不比对的那条路径。
  </p>
</section>

<section class="project-section">
  <h2>ProtSSN 在模型家族里的位置</h2>
  <p>
    ProtSSN 不靠比对的表现，和 <a href="{{ '/zh/blogs/venusrem/' | relative_url }}">VenusREM</a> 靠检索带来的提高，是互补的，不是互相替代：单靠局部几何已经能有竞争力地给突变排序；同源数据在手时，再加上深度进化比对，成绩还能再往上走。在 Venus / Prot* 这一套里，选哪个模型，对应你手上有什么输入：
  </p>
  <ul>
    <li><strong>有结构，没有深比对</strong> → ProtSSN（局部 $C_\alpha$ 几何适配器，严格不用 MSA）。</li>
    <li><strong>结构被离散成词，放进完整的 Transformer</strong> → <a href="{{ '/zh/blogs/prosst/' | relative_url }}">ProSST</a>（序列和结构一起分词）。</li>
    <li><strong>有深度同源比对</strong> → VenusREM（把检索到的 MSA 上下文直接融进零样本分数）。</li>
  </ul>
  <p>
    实际做起来，突变筛选就成了两种速度：早期设计轮可以用 ProtSSN 从结构立刻排出候选；深度比对到了之后，再交给检索增强的打分。
  </p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>
    Tan et al. Semantical and geometrical protein encoding toward enhanced bioactivity and thermostability. <em>eLife</em> 2025;13:RP98033. <a href="https://doi.org/10.7554/eLife.98033" target="_blank" rel="noopener noreferrer">doi: 10.7554/eLife.98033</a>.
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
