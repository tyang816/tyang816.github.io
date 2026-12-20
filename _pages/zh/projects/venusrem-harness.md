---
permalink: /zh/blogs/venusrem-harness/
redirect_from:
- /zh/projects/venusrem-harness/
title: "不重新训练，抬高零样本突变预测"
layout: default
project: venusrem-harness
section: overview
lang: zh-CN
alt_url: /blogs/venusrem-harness/
author_profile: true
description: 一套不依赖具体模型的进化与结构校正。在约 310 万个突变上，71 种蛋白质模型设置全部提高。
seo_title: "VenusREM-Harness：蛋白质基础模型零样本适应度预测 | 谭扬"
seo_description: "VenusREM-Harness 是面向蛋白质基础模型的零样本适应度预测通用框架。VenusREM2 在 ProteinGym 达到 0.556，并发布病毒突变数据集 VenusViroHub。"
keywords:
  - VenusREM-Harness
  - VenusREM2
  - VenusViroHub
  - VenusMutHub
  - ProteinGym
  - 蛋白质适应度
  - 零样本适应度预测
  - 蛋白质基础模型
  - protein fitness
  - zero-shot fitness
  - protein foundation model
---

<header class="project-hero">
  <p class="project-kicker">适应度预测 · arXiv 2026</p>
  <h1>不重新训练，抬高零样本突变预测</h1>
  <p class="project-lede">
    一套不依赖具体模型的进化与结构校正。在约 310 万个突变上，71 种蛋白质模型设置全部提高。
  </p>
  <p class="project-authors">
    Yang Tan, Qijia Tian, Bingxin Zhou, Gangyu Sun, Bozitao Zhong, Mingchen Li, Yuanxi Yu, Nanqing Dong, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://arxiv.org/abs/2609.34654" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusREM-Harness" target="_blank" rel="noopener noreferrer">代码</a>
    <a class="project-btn project-btn--ghost" href="https://proteingym.org/benchmarks" target="_blank" rel="noopener noreferrer">ProteinGym</a>
  </div>
</header>

<p>
  预训练的蛋白质基础模型可以在几秒内给上百万个氨基酸替换打分，但零样本排出的顺序仍然和实验测得的适应度对不齐。这个领域的默认做法是把参数做大，或者用更多数据微调。VenusREM-Harness 走另一条路：模型权重不动，在推理之后重新校正分数。
</p>

<section class="project-section">
  <h2>预训练分数里已经写进的偏差</h2>
  <p>
    蛋白质语言模型在规模很大、重复很高的序列库上训练。这种重复在权重里留下统计印记：模型记住了整个序列宇宙里哪些氨基酸在全局上更常见，这份背景先验会渗进每一个突变分数。
  </p>
  <p>
    评估一条具体蛋白时，全局常见程度往往不是合适的参照。要紧的是，在这条蛋白自己的同源家族里，进化在这个位置上容许什么。多序列比对（MSA）直接记下这件事：把家族成员对齐之后，每个位点变成一列，列里的氨基酸频率反映局部进化约束。常规的预训练模型在推理时不看这一列，只用预训练时记住的压缩印象。
  </p>
</section>

<section class="project-section">
  <h2>打分之后的三步校正</h2>
  <p>
    把 MSA 频率直接混进模型 logits 太粗。VenusREM-Harness 接在任意预训练打分器之后，用两道互相配合的门控：
  </p>
  <ol>
    <li><strong>基础打分。</strong>任意预训练模型照常给候选替换打分。</li>
    <li><strong>按不确定性加权的进化校正。</strong>进化先验在两种情形里作用相反。模型已经很有把握地区分开高适应度和低适应度替换时，再灌进家族频率，会冲淡一个本来校准好的判断。校正奏效的是模型不确定的位点：几个互相竞争的替换分数很平、几乎分不开，整体塌向训练集平均。用位点上的不确定程度去缩放列频率这一项，进化信号就加在模型自己排不出顺序的地方。</li>
    <li><strong>按结构衰减。</strong>不是每个残基的结构利害都一样。埋在分辨清楚的核心里的替换，和折叠稳定性、功能绑得很紧，进化校正就多留。溶剂暴露的表面残基，或者结构分辨差的区域，局部噪声更大，调整就减弱。残基埋藏和结构可靠性一起决定校正留下多少。</li>
  </ol>
  <figure class="project-figure">
    <img src="{{ '/images/papers/venusrem-harness.png' | relative_url }}" alt="VenusREM-Harness 框架" loading="lazy">
    <figcaption>VenusREM-Harness 框架。基础打分之后，位点不确定程度决定 MSA 列频率调整的权重，结构埋藏和可靠性再调节这次调整保留多少。六个经过校正的 ProSST 模型做 z-score 归一化后平均，得到 VenusREM2。</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>310 万个突变上的一致提高</h2>
  <p>
    这套校正只作用在推理之后的分数上，所以跨架构都能用：只看序列的语言模型、从结构反推序列的逆折叠模型，以及直接读入结构的多模态模型。
  </p>
  <p>
    我们在三个基准上评估了 VenusREM-Harness：ProteinGym（公开的替换实验）、VenusMutHub，以及 VenusViroHub（病毒蛋白）。合计 1,211 个实验、大约 310 万个测过的突变。71 种模型与基准设置的 Spearman 秩相关全部提高，单模型平均提高 +0.073。
  </p>
  <p>
    把校正后的模型合在一起，准确度还能再往上走。我们让六个 ProSST 模型走同一套校正。原始分数的尺度在模型之间差很多，直接平均会让数值更大的模型占主导，排序信号被抹平。先对每个模型校正后的分数做 z-score 标准化，再平均，得到 VenusREM2。
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>方法</th>
          <th>评估范围</th>
          <th>主要结果</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>VenusREM-Harness（单模型校正）</td>
          <td>ProteinGym、VenusMutHub 与 VenusViroHub 上的 71 种设置（1,211 个实验，约 310 万个突变）</td>
          <td>Spearman 平均提高 +0.073（71/71 全部提高）</td>
        </tr>
        <tr>
          <td>VenusREM2（6 模型 z-score 集成）</td>
          <td>ProteinGym</td>
          <td>平均 Spearman 0.556（比此前 SOTA 高 +0.038；各划分均为第一）</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p>
    在 ProteinGym 上，VenusREM2 在每一种划分里都排第一：功能类别、类群、MSA 深度、突变数量。
  </p>
</section>

<section class="project-section">
  <h2>边界，以及做法上的转变</h2>
  <p>
    事后校正受它读取的辅助信号质量限制。MSA 很浅时，列频率变吵，相对基础模型几乎抬不起来。结构分辨差时，用来调节校正的埋藏和可靠性估计也会变弱。
  </p>
  <p>
    此前的 <a href="{{ '/zh/blogs/venusrem/' | relative_url }}">VenusREM</a> 把比对信号直接做进一个专门的打分架构，提高绑在那一个模型上。把进化和结构校正从权重里拿出来，做成独立的事后框架之后，VenusREM-Harness 把同一套生物学先验变成任意预训练蛋白质模型都能直接套上的升级。
  </p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>如果使用 VenusREM-Harness 或 VenusREM2，请引用：</p>
  <div class="project-cite">
{% raw %}<pre><code>@misc{tan2026venusremharness,
  title={A General Harness for Protein Foundation Model Fitness Prediction},
  author={Tan, Yang and Tian, Qijia and Zhou, Bingxin and Sun, Gangyu and Zhong, Bozitao and Li, Mingchen and Yu, Yuanxi and Dong, Nanqing and Hong, Liang},
  year={2026},
  eprint={2609.34654},
  archivePrefix={arXiv},
  primaryClass={q-bio.QM},
  url={https://arxiv.org/abs/2609.34654}
}</code></pre>{% endraw %}
  </div>
</section>
