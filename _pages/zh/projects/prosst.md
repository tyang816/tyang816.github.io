---
permalink: /zh/blogs/prosst/
title: "ProSST: Protein Language Modeling with Quantized Structure and Disentangled Attention"
layout: venus-study
project: prosst
section: overview
lang: zh-CN
alt_url: /blogs/prosst/
description: "把结构词表从 2,048 扩到 4,096，预训练困惑度继续下降，下游指标却回落了。用三张交互图拆开看词表和注意力各起了什么作用。"
keywords: ["ProSST","NeurIPS 2024","structure tokens","disentangled attention"]
redirect_from:
- /zh/projects/prosst/
- /zh/pub/prosst/
- /zh/project/prosst/
---

<section class="post-lede" id="overview">
  <p>如果把蛋白质的三维结构写成一串词，词表多大才够用？</p>
  <p>我们把 ProSST 的结构词表从 2,048 扩到 4,096，预训练困惑度从 9.033 降到 8.880。只看训练日志，我会选后一个模型。但把它们拿到下游任务上，DeepLoc 准确率和 ProteinGym 的三项指标全都低了一点。论文最后用的是 <strong>2,048</strong>。</p>
</section>

{% include venus-figure.html id="stats" %}

<section class="post-section" id="vocabulary">
  <h2>先看词表里只有一个词的时候</h2>
  <p>序列里相邻的氨基酸，在纸上挨着写。蛋白质折叠后，序列上隔了几十个位置的两个残基也可能靠得很近。ProSST 给每个位置配了一个结构词，用它概括这个位置周围的三维形状。相似的局部形状可以共用一个词。</p>
  <p>如果词表大小 K 等于 1，每个位置都会拿到同一个词。这是我最喜欢的一组对照。模型读到了额外的符号，却靠它区分不了任何两种形状。此时 ProteinGym 的 Spearman 是 0.390，和完全不给结构词时的 0.392 几乎一样。</p>
  {% include venus-figure.html id="vocab" title="从没有结构词到 4,096 个词" note="折线按实验顺序等距排列八种 K，横轴间距不代表词表大小之差。下方还列出 Foldseek 和 DSSP 两种参照。切到困惑度时，数值越低越好。DeepLoc 展示论文报告的平均准确率。" source="表 3" p=9 %}
  <p>真正拉开差距的是从 1 到 20，秩相关从 0.390 升到 0.438。再往后，增加词表带来的变化并不均匀。128 到 512 只相差 0.002，1,024 到 2,048 却差了 0.019。</p>
  <p>把指标换成困惑度，曲线一直往下走。预训练时，模型要猜回被遮住的氨基酸。这个任务做得更好，未必就能更准确地排出实验里各个变体的顺序。2,048 是这组实验里的选择，0.006 的差距也值得放在这个范围内看。</p>
</section>

<section class="post-section" id="attention">
  <h2>有了两串词，模型该怎么读？</h2>
  <p>在 ProSST 里，一个位置既有氨基酸身份，也有结构词。想象在读一句话，我们有时想知道这个词和前面哪个词有关，有时想知道它处在什么位置。把所有信息先加起来再算一个分数，读者就很难知道哪种联系起了作用。</p>
  <p>我们把残基、结构和相对位置之间的几类联系拆开计算。这就是标题里的解耦注意力。表 4 每次拿掉其中一部分，再看哪些任务受影响。</p>
  {% include venus-figure.html id="attention" title="去掉一部分注意力，哪些分数会变？" note="R 代表残基，S 代表结构，P 代表位置。减号表示移除相应方向的联系，PE 表示位置编码。完整模型以蓝色标出，行序随指标变化。" source="表 4" p=9 %}
  <p>去掉位置编码，Spearman 从 0.504 降到 0.095。换成普通自注意力，得到 0.401。也有例外。去掉结构到残基的联系后，Spearman 降到 0.475，NDCG 却从 0.777 变为 0.779。若只放一列分数，读者看不到这种分歧。</p>
</section>

<section class="post-section" id="bench">
  <h2>换一把尺子，榜首也会换</h2>
  <p>Spearman 看整张表的顺序，NDCG 给排在前面的结果更高权重，Top-recall 则看真正靠前的结果有多少被找回来。用同一组预测，三种问法就可能给出不同的答案。</p>
  {% include venus-figure.html id="protein" title="20 种模型设置，三种排名指标" note="数据取自 NeurIPS 2024 论文的 ProteinGym 评测。星号沿用原表，表示相应的集成版本。点选模型后切换指标，可跟踪它在榜单上的位置。" source="表 1" p=7 %}
  <p>ProSST 的 Spearman 为 0.504，Top-recall 为 0.239，两列都排在第一。切到 NDCG，Tranception-EVE 以 0.786 排在前面。这样读完表，我才知道该怎样向别人解释“表现最好”这句话。</p>
</section>

<section class="post-section" id="transfer">
  <h2>后来为什么又用上六种词表？</h2>
  <p>单独看一行，我会选 2,048。后来在 <a href="/zh/blogs/venusrem-harness/">VenusREM-Harness</a> 里，VenusREM2 却同时用了六种词表大小的 ProSST。单个模型哪一个得分最高，和多个模型犯的错是否相同，是两个不同的问题。</p>
  <p>再往前看，<a href="/zh/blogs/protssn/">ProtSSN</a> 把邻近关系直接交给图网络。ProSST 则把局部几何变成可以阅读的词。两篇放在一起，恰好可以对照同一份结构信息在两种模型里分别长什么样。</p>
</section>
