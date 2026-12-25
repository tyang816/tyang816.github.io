---
permalink: /zh/blogs/protssn/
title: "Semantical and geometrical protein encoding toward enhanced bioactivity and thermostability"
layout: venus-study
project: protssn
section: overview
lang: zh-CN
alt_url: /blogs/protssn/
description: "ProtSSN 在两项热稳定性评测中领先，为什么在 ProteinGym 的稳定性一栏却排不到第一？比较 30 种配置，再看结构来源对结果的影响。"
keywords: ["ProtSSN","eLife","ProteinGym","protein stability","geometric learning"]
redirect_from:
- /zh/projects/protssn/
- /zh/pub/protssn/
- /zh/project/protssn/
---

<section class="post-lede" id="overview">
  <p>翻开 ProtSSN 论文的第一张表，先看 ΔTm 和 ΔΔG 两列。最高分都来自 ProtSSN。再往右读，同一张表里还有一列叫 Stability，排第一的却是 ESM-IF1。</p>
  <p>三列都和蛋白质稳定性有关。为什么结论会变？要弄明白这件事，得先看三列分数各自来自哪些实验。</p>
</section>

{% include venus-figure.html id="stats" %}

<section class="post-section" id="stability">
  <h2>同一张表里的三种“稳定性”</h2>
  <p>ΔTm 记录熔解温度的变化，ΔΔG 记录自由能的变化。论文分别整理了 66 组和 36 组实验。ProteinGym 的 Stability 则是另一批深度突变扫描实验按功能分组后的一个子集。三列都用 Spearman 秩相关系数，但各自要排的名单不同。</p>
  {% include venus-figure.html id="stability" title="30 种模型配置在不同实验上的表现" note="蓝色标出 ProtSSN 单模型和集成版本。横线表示原表缺少这一项。ΔTm 与 ΔΔG 来自两套独立评测，其他六列是 ProteinGym v1 的总体和分项结果。" source="表 1" %}
  <p>先点一下 ProtSSN Ensemble。ΔTm 一栏是 0.425，ΔΔG 是 0.440。后者还略低于单模型的 0.442。切到 ProteinGym 稳定性，ESM-IF1 得到 0.624，ProtSSN 集成是 0.568。再看 ProteinGym 总体，两者的顺序又反了，分别是 0.422 和 0.451。</p>
  <p>旧版博客里还有一个 0.449。它来自 2023 年 12 月项目记录的榜单快照。这里把图表和正文统一到 eLife 正式论文的表 1，方便逐行复核。</p>
</section>

<section class="post-section" id="geometry">
  <h2>一个残基有两群邻居</h2>
  <p>把一条氨基酸序列写在纸上，某个位置的左右邻居一目了然。等它折叠起来，原本相隔很远的位置也可能挨到一起。序列中的上下文和空间里的邻居都在描述同一个残基，只是从不同的角度看它。</p>
  <p>我们先用 ESM2 表示序列上下文，再把空间相邻的残基连成图。图网络处理相对几何关系。把整个蛋白质转一个角度，相对位置向量会跟着转，模型对同一个变体的判断应该保持一致。这是等变性在这里的意义。</p>
  <p>ProtSSN 在给新蛋白质打分时不需要另做多序列比对。模型在预训练时已经从大量序列学到了规律。“不用比对”描述的是预测时需要提供什么信息。</p>
</section>

<section class="post-section" id="structures">
  <h2>如果把结构换成另一份预测呢？</h2>
  <p>有时我们拿到的是两份坐标。它们对应同一条序列，一份来自 AlphaFold2，一份来自 ESMFold。如果模型真在读几何信息，换一份结构会带来多大变化？</p>
  {% include venus-figure.html id="fold" title="换结构来源，保持打分模型不变" note="四组对照来自表 2。前两行是参照模型，后九行是 ProtSSN 的不同配置。每一行只比较两种结构来源下报告的秩相关系数。" source="表 2" %}
  <p>以 k20_h512 为例。相互作用这一组，换结构后分数从 0.406 变成 0.371，差了 0.035。催化这一组从 0.449 到 0.439，差了 0.010。换成 ESM-IF1，在同一组相互作用数据上，差距是 0.092。</p>
  <p>还可以看一个反例。表 2 的 ΔΔG 一栏里，ESM-IF1 用 ESMFold 结构时反而得分更高。这里比较的是下游排名，不能据此给两种折叠方法排一个通用的高低。</p>
</section>

<section class="post-section" id="reading">
  <h2>为什么要把结构来源和模型名一起写？</h2>
  <p>如果只告诉我“稳定性得了 0.568”，我连该翻哪张表都不知道。现在我会写全，ProtSSN 集成在 ProteinGym v1 稳定性子集上的 Spearman 是 0.568。只多写了几个词，比较对象就清楚了。</p>
  <p>后来我们尝试了另一种表达几何的方式。<a href="/zh/blogs/prosst/">ProSST</a> 把局部形状压成离散的词，再让语言模型读这些词。到了 <a href="/zh/blogs/venusrem/">VenusREM</a>，我们又把同源家族的信息加了回来。这几篇各自改变了一件事，合在一起看，更容易分清模型在预测时究竟看到了什么。</p>
</section>
