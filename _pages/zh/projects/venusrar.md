---
permalink: /zh/blogs/venusrar/
title: "Rank-and-Reason: Multi-Agent Collaboration Accelerates Zero-Shot Protein Mutation Prediction"
layout: venus-study
project: venusrar
section: overview
lang: zh-CN
alt_url: /blogs/venusrar/
description: "VenusRAR 在 217 组评测中的平均秩相关系数为 0.551。换到测量更完整的 31 组数据，再看排在最前面的结果，推理带来的变化有多大？"
keywords: ["VenusRAR","Rank-and-Reason","ProteinGym","DMS99","zero-shot prediction"]
redirect_from:
- /zh/projects/venusrar/
- /zh/pub/venusrar/
- /zh/project/venusrar/
---

<section class="post-lede" id="overview">
  <p>假设一场比赛有一万人参加。你猜中了前五名，却把后面几千人的名次弄得一团糟。我几乎排对了整张表，唯独漏了冠军。谁预测得更好？</p>
  <p>做 VenusRAR 时，我们遇到的就是这个问题。ProteinGym 常用 Spearman 秩相关系数衡量整张排名表和实验结果有多接近。可实验室拿到表格，最先看的往往只有前几行。我们想知道，大语言模型在这两个地方分别帮了多少忙。</p>
</section>

{% include venus-figure.html id="stats" %}

<section class="post-section" id="global">
  <h2>0.551 这个分数，哪些功劳该算给大语言模型？</h2>
  <p>先看两条基线。在 ProteinGym 的 217 组数据上，直接让 DeepSeek-Reasoner 预测，平均秩相关系数只有 0.159。换成已有的蛋白质模型，VenusREM 和 AIDO-Protein-RAG 都能达到 0.518。</p>
  <p>我们把六个专业模型的分数等权平均，已经能得到 0.542。在 VenusRAR 的第一阶段 Rank，语言模型会参考当前蛋白质的背景信息，判断各个模型的意见该占多大分量。这样得到的平均相关系数是 0.551。</p>
  {% include venus-figure.html id="global" title="15 种方法在 ProteinGym 上的秩相关系数" note="选择功能类别查看各项排名。全局列沿用论文报告的平均值。深蓝色标出 VenusRAR 的两种设置。切到稳定性一栏，两者会交换位置。" source="表 1" p=5 %}
  <p>把 0.518 和 0.551 放在一起，很容易把 0.033 的差距都算到语言模型头上。但从单个模型换成等权平均，分数已经高了 0.024。保留同一组六个模型，只换一种办法综合它们的意见，差距是 0.009。分开看，结合这类任务从 0.478 升到 0.497，稳定性却从 0.661 略降到 0.658。</p>
  <p>换一款语言模型来做判断呢？<a href="https://arxiv.org/pdf/2602.00197v2#page=18">附录表 11</a> 里，五款模型的全局分数从 0.543 到 0.551，最高的恰好是前面单独预测只得了 0.159 的 DeepSeek-Reasoner。让它自己排，和请它权衡六个专业模型的意见，考的是两种能力。</p>
  <p class="figure-note">核对数据时我发现，表 1 和表 11 里，等权平均和 DeepSeek-Reasoner 两行的“表达”与“生物体适应度”数值顺序相反。上图按表 1 绘制，两表的全局分数一致。</p>
</section>

<section class="post-section" id="budget">
  <h2>只看前十名，会得到同一个结论吗？</h2>
  <p>要知道模型有没有漏掉真正的前五名，先得知道哪些变体排在前五。如果大量变体没有实验记录，这个问题就很难回答。我们从 217 组数据里挑出 31 组，要求单点突变的测量覆盖率超过 99%。这也是 ProteinGym-DMS99 名字里“99”的来历。</p>
  <p>在这批数据上，我们把 Rank 给出的名单和第二阶段 Reason 复核后的名单放在一起比较。两份名单一样长。Hit 5 看实测前五名有多少被找回，Top 5% 看入选者中有多少属于实测前 5%，Max 只看名单里表现最好的一个。</p>
  {% include venus-figure.html id="budget" title="同一款语言模型，复核前后差多少？" note="图中显示论文表 13 的均值，单位为 %。虚线是六个模型等权平均的基线。Max 先在各组内把实测分数缩放到 0 到 1，再换算成百分数。各项的含义不同，切换时横轴会调整。" source="表 13" p=19 %}
  <p>选 DeepSeek-Reasoner，看 Hit 5。名单长度为 10 时，Rank 得到 1.29%，Reason 得到 2.58%。把长度改为 40，方向反了，复核前是 5.38%，复核后是 4.73%。这时候再把指标切到 Max，分数又从 68.42 升到了 69.50。</p>
  <p>这几件事可以同时发生。举个简化的例子，一份名单里有实测第二、第三名，另一份只找到了第一名。按 Hit 5 算，第一份找回了五个中的两个，第二份只找回了一个。按 Max 算，第二份名单里有冠军。</p>
  <p>把表中的五款语言模型和四种名单长度逐一配对，我数了一遍。复核后，Max 的 20 个均值全部提高。换成 Hit 5，15 个提高，3 个降低，2 个在表中精度下相同。各组反复用到了相同的实验数据，这些计数只能描述变化方向。</p>
</section>

<section class="post-section" id="evidence">
  <h2>14 个阳性，回答了另一个问题</h2>
  <p>在 Cas12i3 的实验中，30 个候选里有 14 个的活性高于野生型，比例为 46.7%。这里的门槛是超过野生型。前面算 Hit 5 时，门槛是进入整组实测结果的前五名。两个百分数不能放在同一列比较。</p>
  <p>这次实验给了我们一个真实的阳性数。要把其中几个归功于第二阶段，还得知道只采用第一阶段名单时能有几个。单看这 30 个结果，回答不了这个问题。<a href="https://arxiv.org/pdf/2602.00197v2#page=8">图 4</a> 展示了实验结果。</p>
</section>

<section class="post-section" id="context">
  <h2>为什么我会把两张成绩单都留下来</h2>
  <p>如果只看全库的平均值，0.542 和 0.551 非常接近。如果只挑一个最漂亮的相对涨幅，又很容易忽略基线有多低。我更愿意把问题问得具体一点。整张表排得准吗？排在前面的那几个里，最好的一个怎么样？还有多少真正的前五名被漏掉了？</p>
  <p>在 <a href="/zh/blogs/baground/">BaGround 的抗体盲测</a>里，我们也碰到了类似的分歧。一个模型可以很好地排完整张表，却把第一个阳性排在第十二名。读到这样的结果，我会先问一句，实验室当时能测几个？</p>
</section>
