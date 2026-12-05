---
permalink: /zh/blogs/venusrar/
title: "先排文库，再推理短名单"
layout: default
project: venusrar
section: overview
lang: zh-CN
alt_url: /blogs/venusrar/
author_profile: true
description: VenusRAR 把全库突变排序和生物物理短名单审计拆开。ProteinGym 的 Spearman 从约 0.518 提到约 0.551，ProteinGym-DMS99 的 Top-5 命中率最高提高 367%，Cas12i3 上阳性率 46.7%。
redirect_from:
- /zh/projects/venusrar/
- /zh/pub/venusrar/
- /zh/project/venusrar/
---

<header class="project-hero">
  <p class="project-kicker">智能体 · arXiv 2026</p>
  <h1>先排文库，再推理短名单</h1>
  <p class="project-lede">
    VenusRAR 把全库突变排序和生物物理短名单审计拆开。ProteinGym 的 Spearman 从约 0.518 提到约 0.551，ProteinGym-DMS99 的 Top-5 命中率最高提高 367%，Cas12i3 上阳性率 46.7%。
  </p>
  <p class="project-authors">
    Yang Tan<sup>*</sup>, Yuanxi Yu<sup>*</sup>, Can Wu, Bozitao Zhong, Mingchen Li, Guisheng Fan, Jiankang Zhu, Yafeng Liang, Nanqing Dong, Liang Hong
    <br><span style="font-size:0.9em;">（* 共同一作）</span>
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://arxiv.org/abs/2602.00197" target="_blank" rel="noopener noreferrer">arXiv (2602.00197)</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusRAR" target="_blank" rel="noopener noreferrer">代码</a>
    <a class="project-btn project-btn--ghost" href="https://proteingym.org/benchmarks" target="_blank" rel="noopener noreferrer">ProteinGym</a>
  </div>
</header>

<p>
  突变打分器可以在整份深度突变扫描文库上给出很强的相关，同时仍把一个体积很大的替换排进埋藏核心、靠近名单顶部。这种错位来自基准和湿实验之间的基本差距：Spearman 相关一次评估成千上万个变体，而实验团队下周只会合成少数几个设计。
</p>
<p>
  今天，这段差距靠人工分诊来补。下单 DNA 之前，研究者在结构查看器里检查高分候选，核对堆积和几何，丢掉明显的结构失败。这种审查慢、主观，而且没法在不同项目之间复现。VenusRAR（Rank-and-Reason）把这道非正式的第二遍检查变成明确、可重复的阶段：把全库排序和 top-k 合成选择拆开，让这两个目标不再挤在同一个分数里互相争。
</p>

<section class="project-section">
  <h2>两个阶段，两件不同的事</h2>
  <p>
    VenusRAR 把零样本突变预测拆成两个协作的多智能体阶段，也可以直接在 <a href="{{ '/zh/blogs/venusfactory2/' | relative_url }}">VenusFactory2</a> 里跑：
  </p>
  <ol>
    <li><strong>Rank-Stage（全库排序）。</strong>来自预训练蛋白质模型的上下文信号——<a href="{{ '/zh/blogs/venusrem/' | relative_url }}">VenusREM</a>、<a href="{{ '/zh/blogs/prosst/' | relative_url }}">ProSST</a> 和 <a href="{{ '/zh/blogs/protssn/' | relative_url }}">ProtSSN</a>——由计算专家和虚拟生物学家协作汇总。这一阶段只关心一件事：把整个突变景观排得尽可能干净。</li>
    <li><strong>Reason-Stage（生物物理短名单审计）。</strong>排序出来之后，多智能体小组按几何和堆积约束检查顶部候选，重新评估高分突变在结构上是否说得通。小组不给出一份看不透的重打分，而是写出明确的思维链，记下每个决定背后的生物物理理由。</li>
  </ol>
</section>

<section class="project-section">
  <h2>基准和湿实验验证</h2>
  <p>
    每个阶段优化的是工程循环里不同的决定，所以我们用和阶段匹配的指标来评估：全库排序用 Spearman 相关，短名单精度用 Top-5 命中率，湿实验验证用实验倍数。
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>阶段</th>
          <th>基准或对象</th>
          <th>指标</th>
          <th>结果</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Rank-Stage</td>
          <td>ProteinGym</td>
          <td>全库 Spearman</td>
          <td>约 0.551（此前 VenusREM 一级基线约 0.518）</td>
        </tr>
        <tr>
          <td>Reason-Stage</td>
          <td>ProteinGym-DMS99</td>
          <td>Top-5 命中率</td>
          <td>相对未校正短名单最高提高 +367%</td>
        </tr>
        <tr>
          <td>端到端湿实验</td>
          <td>Cas12i3 核酸酶</td>
          <td>实验命中率与活性</td>
          <td>30 个里 14 个阳性（46.7%），含 4.23× 和 5.05× 的活性提高</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p>
    Cas12i3 核酸酶上的湿实验，检验的是在实验预算很紧时，更干净的名单顶部能不能兑现。一批 30 个经过排序和审计的突变里，14 个是阳性，将近半块板，其中最好的设计达到 4.23 倍和 5.05 倍的活性提高。一轮核酸酶实验不能代表每一个蛋白家族，但它说明生物物理审计能把真实的功能命中集中进一份很小的合成预算。
  </p>
</section>

<section class="project-section">
  <h2>让每一轮选择都可审计</h2>
  <p>
    把统计打分和结构推理分开，给蛋白质工程流程一份更干净的约定。以后的系统不必强迫一个标量分数同时回答「整库排得怎么样？」和「周一该合成哪五个突变？」。同样重要的是，记下 Reason-Stage 的几何理由，会把每一轮设计变成结构化的记忆，用来指导下一次实验。
  </p>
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
