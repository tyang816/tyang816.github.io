---
permalink: /zh/blogs/venusfactory/
title: "VenusFactory: An Integrated System for Protein Engineering with Data Retrieval and Language Model Fine-Tuning"
layout: venus-study
project: venusfactory
section: overview
lang: zh-CN
alt_url: /blogs/venusfactory/
description: "同样是 LoRA，为什么在 DeepSol 上四个模型都涨分，到了 GO-CC 又都掉分？对照 VenusFactory 论文里 22 个数据集的结果和可训练参数量。"
keywords: ["VenusFactory","ACL 2025","protein language models","LoRA","SES-Adapter"]
redirect_from:
- /zh/projects/venusfactory/
- /zh/pub/venusfactory/
- /zh/project/venusfactory/
---

<section class="post-lede" id="overview">
  <p>把 ESM2 的主干参数冻结，只训练输出层，在 DeepSol 上能得到 66.52% 的准确率。改用 LoRA，准确率升到 74.41%。如果只看这组结果，我大概会说，微调很值得。</p>
  <p>再翻到同一张表的 GO-CC 一栏。还是 ESM2，还是这两种训练方式，F₁ 最大值却从 57.74 降到了 46.09。更有意思的是，换掉 ESM2，另外三个模型在这两项任务上也都一升一降。</p>
  <p>这正是我们做 VenusFactory 时想让人看清的事。读到“微调有用”，我想知道它在哪些数据集上成立，换个模型之后还成不成立。为此，我们把数据检索、训练和评测放进了同一个开源工具包。</p>
</section>

{% include venus-figure.html id="stats" %}

<section class="post-section" id="tasks">
  <h2>同一个问题，换个数据集再问一遍</h2>
  <p>DeepSol 要判断蛋白质是否可溶。GO-CC 要标出蛋白质与哪些细胞组分有关，一个蛋白质可以有多个标签。两者用的指标不同，所以我会先在同一组数据里比较训练方式，再看换了任务，结论有没有变。</p>
  {% include venus-figure.html id="tasks" title="四个主干模型在 22 个数据集上的表现" note="从 DeepSol 切到 GO-CC 看每一行的变化。准确率和最大 F₁ 用百分制，Spearman 相关系数乘以 100。另有 7 个数据集只报告了 Freeze 和 LoRA，表中横线表示未报告。" source="表 2、3" p=4 %}
  <p>只换一份可溶性数据，也足以改变结论。在 DeepSol 上，四个模型的 LoRA 分数都高于 Freeze。切到 DeepSoluE，只有 ProtBert 还在涨，从 53.55 到 55.32。ESM2 的差距很小，54.58 对 54.23。单次实验里这 0.35 个百分点的差距，值得用不同随机种子再试几次。</p>
  <p>我把两张表中同一模型、同一数据集下的 LoRA 和 Freeze 逐一配对。88 组里，LoRA 有 56 组更高，32 组更低。这样的计数能保留每次比较的方向，不过在两个任务上各赢一次，差距可能是零点几分，也可能是十几分。</p>
</section>

<section class="post-section" id="sizes">
  <h2>冻结了主干，为什么还有一百多万个参数要训练？</h2>
  <p>以 ESM2-650M 为例。Freeze 固定了预训练模型，接在后面的预测层仍然要学。论文表 7 里，这部分有 166 万个可训练参数。LoRA 让模型内部的一小部分新增参数也参与学习，总数变成 367 万。SES-Adapter 还要处理结构信息，表中列出的是 1,486 万。</p>
  {% include venus-figure.html id="sizes" title="可训练的参数有多少？" note="在百万参数和占比之间切换。占比的分母是各自模型的总参数量。图表采用论文的统计口径，实际显存和耗时还受输入长度、结构处理等因素影响。" source="表 7" p=11 %}
  <p>换成 ProtT5-XL-U50，LoRA 有 400 万个参数要训练，比 ESM2 多，占比却只有 0.33%，低于 ESM2 的 0.56%。两个数字都对。谈训练规模时，我会把分子和分母一起写出来。</p>
  <p>还要留意输入的差别。论文里的 SES-Adapter 多看了结构信息。它和 LoRA 相差几分，里面既有适配方式的影响，也有输入的影响。要单独量出结构信息的贡献，需要另外做一组控制输入的实验。</p>
</section>

<section class="post-section" id="system">
  <h2>如果结果不同，先看大家用的是哪份数据</h2>
  <p>看到两个都叫“定位预测”的结果，很容易以为它们能直接比较。论文里有三个名字相近的数据集。DeepLocBinary 是二分类，DeepLocMulti 是多分类，DeepLoc2Multi 允许多个标签。前两个报准确率，最后一个报最大 F₁。连测试集大小也不同，分别是 1,728、2,742 和 2,744。</p>
  <p>这些区别藏在<a href="https://aclanthology.org/2025.acl-demo.23.pdf#page=12">附录表 8</a>里，却决定了前面的分数应该怎么读。VenusFactory 把数据拆分、标签与评测方式一起整理，保留每个任务自己的定义。网页界面和命令行用的是同一套数据约定。</p>
  <p>另一个常见问题是同一个蛋白质有好几份记录。UniProt 提供序列和注释，RCSB PDB 收录实验结构，AlphaFold DB 提供预测结构，InterPro 描述家族和功能域。把检索和评测放在一起，复查一个结果时就更容易分清数据来自哪里。</p>
</section>

<section class="post-section" id="reading">
  <h2>论文里有 40 多个模型，图里为什么只有四个？</h2>
  <p>ACL 2025 论文发布时，工具包支持 40 多个蛋白质语言模型和 40 多个数据集。实际出现在主结果表里的是四个主干、22 个数据集。前者讲软件能接什么，后者才是这篇论文做过的比较。这里的图表严格按后者绘制。</p>
  <p>这次整理数据时，我最想保留的恰好是 GO-CC 那一列。它提醒我，每次看到一个方法在新任务上提高了分数，都该回头看看，最简单的冻结基线能做到多少。</p>
  <p>后来我们又做了 <a href="/zh/blogs/venusfactory2/">VenusFactory2</a>。第一版把不同实验放在一起比较，第二版开始追问，如果研究者只写下问题，智能体能否把问题讲清楚、把结果查明白？</p>
</section>
