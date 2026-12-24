---
permalink: /zh/blogs/venusrar/
title: "Rank-and-Reason: Multi-Agent Collaboration Accelerates Zero-Shot Protein Mutation Prediction"
layout: venus-study
project: venusrar
section: overview
lang: zh-CN
alt_url: /blogs/venusrar/
description: "VenusRAR 多个智能体共同选出的 30 个 Cas12i3 变体中，14 个在湿实验里活性超过野生型，阳性率为 46.7%。其中两个变体的实测活性分别达到野生型的 5.05 倍和 4.23 倍。"
keywords: ["VenusRAR","Rank-and-Reason","ProteinGym","DMS99","Cas12i3","wet-lab validation","AI agents","zero-shot prediction"]
redirect_from:
- /zh/projects/venusrar/
- /zh/pub/venusrar/
- /zh/project/venusrar/
---

<section class="post-lede" id="overview">
  <p>如果只能测 30 个，VenusRAR 的 Agent 挑出的这份名单里，有多少个能在实验室里真正超过野生型？</p>
  <p>我们把这 30 个 Cas12i3 变体都测了一遍。<strong>14 个活性高于野生型，湿实验阳性率为 46.7%。</strong>其中表现最好的两个，实测活性分别达到野生型的 <strong>5.05 倍和 4.23 倍</strong>。只看阳性率，很容易错过后面这两个数。毕竟，刚过线和达到五倍，都只算一个阳性。</p>
</section>

{% include venus-figure.html id="stats" %}

<section class="post-section" id="evidence">
  <h2>Agent 选出的 30 个候选，实测表现如何？</h2>
  <p>平时做模型评测，别人已经把实验做完了，我们拿着预测结果去对答案。这次顺序倒了过来。实验结果还没出来，VenusRAR 的几个智能体就得先交出一份名单。第一轮 Rank 把六个蛋白质模型的意见汇总成一张排名表。第二轮 Reason 里，三个智能体分别检查模型之间的分歧、结构证据和实验可行性，复核哪些候选值得占用这 30 个名额。</p>
  <p>看 <a href="https://arxiv.org/pdf/2602.00197v2#page=8">论文图 4b</a> 里的虚线。我们把野生型的活性记为 1，30 个候选中有 14 个在虚线上方，16 个在下方。野生型本身是对照，不占这 30 个名额。</p>
  {% include venusrar-assay.html %}
  <p>把图里的门槛切到野生型的两倍，还有 3 个候选过线。再切到四倍，剩下 2 个。反过来看，即使把这两个表现最突出的变体放到一边，名单里还有 12 个阳性。</p>
  <p>这 14 个阳性里，有几个是靠 Agent 第二轮复核才找出来的？这次湿实验测了最终名单。要在 Cas12i3 上回答这个问题，还需要把只做第一轮排序的名单也测一遍。好在有些公开数据几乎把所有候选都测过了，我们可以在那里把两份名单放在一起比。</p>
</section>

<section class="post-section" id="budget">
  <h2>让 Agent 多看一遍，名单会变好吗？</h2>
  <p>在 ProteinGym 的 217 组数据里，我们找到了 31 组单点突变测量覆盖率超过 99% 的数据。这就是 ProteinGym-DMS99 名字里“99”的来历。有了这些实验记录，Rank 和 Reason 给出的两份等长名单就有了同一份参照。</p>
  <p>这里的“命中”换了个问法。刚才算阳性率，分母是送去做实验的 30 个候选，看其中几个超过野生型。现在算 Hit 5，分母是实测排名最高的 5 个变体，看名单找回了几个。Top 5% 看入选者中有多少属于实测前 5%，Max 只看名单里表现最好的一个。</p>
  {% include venus-figure.html id="budget" title="同一款语言模型，复核前后差多少？" note="图中显示论文表 13 的均值，单位为 %。虚线是六个模型等权平均的基线。Max 先在各组内把实测分数缩放到 0 到 1，再换算成百分数。各项的含义不同，切换时横轴会调整。" source="表 13" p=19 %}
  <p>选 DeepSeek-Reasoner，看 Hit 5。名单长度为 10 时，Rank 得到 1.29%，Reason 得到 2.58%。把长度改为 40，方向反了，复核前是 5.38%，复核后是 4.73%。这时候再把指标切到 Max，分数又从 68.42 升到了 69.50。</p>
  <p>举个例子，第一份名单里有实测第二、第三名，第二份只找到了第一名。按 Hit 5 算，第一份找回了五个中的两个，第二份只找回一个。按 Max 算，第二份却赢了，因为它找到了最好的那个。</p>
  <p>把表中的五款语言模型和四种名单长度逐一配对，我数了一遍。复核后，Max 的 20 个均值全部提高。换成 Hit 5，15 个提高，3 个降低，2 个在表中精度下相同。各组反复用到了相同的实验数据，这些计数只能描述变化方向。</p>
</section>

<section class="post-section" id="global">
  <h2>大语言模型究竟帮了什么忙？</h2>
  <p>再把目光从这几十个候选移到整张排名表。ProteinGym 用 Spearman 秩相关系数衡量预测顺序和实测顺序有多接近。在 217 组数据上，直接让 DeepSeek-Reasoner 预测，平均秩相关系数只有 0.159。换成已有的蛋白质模型，VenusREM 和 AIDO-Protein-RAG 都能达到 0.518。</p>
  <p>我们把六个专业模型的分数等权平均，已经能得到 0.542。在 VenusRAR 的第一阶段 Rank，语言模型会参考当前蛋白质的背景信息，判断各个模型的意见该占多大分量。这样得到的平均相关系数是 0.551。</p>
  {% include venus-figure.html id="global" title="15 种方法在 ProteinGym 上的秩相关系数" note="选择功能类别查看各项排名。全局列沿用论文报告的平均值。深蓝色标出 VenusRAR 的两种设置。切到稳定性一栏，两者会交换位置。" source="表 1" p=5 %}
  <p>把 0.518 和 0.551 放在一起，很容易把 0.033 的差距都算到语言模型头上。但从单个模型换成等权平均，分数已经高了 0.024。保留同一组六个模型，只换一种办法综合它们的意见，差距是 0.009。分开看，结合这类任务从 0.478 升到 0.497，稳定性却从 0.661 略降到 0.658。</p>
  <p>换一款语言模型来做判断呢？<a href="https://arxiv.org/pdf/2602.00197v2#page=18">附录表 11</a> 里，五款模型的全局分数从 0.543 到 0.551，最高的恰好是前面单独预测只得了 0.159 的 DeepSeek-Reasoner。让它自己排，和请它权衡六个专业模型的意见，考的是两种能力。</p>
  <p class="figure-note">核对数据时我发现，表 1 和表 11 里，等权平均和 DeepSeek-Reasoner 两行的“表达”与“生物体适应度”数值顺序相反。上图按表 1 绘制，两表的全局分数一致。</p>
</section>

<section class="post-section" id="context">
  <h2>如果只给做实验的同事看一张图</h2>
  <p>我会选开头那张。30 个名额换来 14 个阳性，能看出这次 Agent 选中的候选有多大比例超过了野生型。再看最长的两根横条，就知道这次挑出来的好候选，究竟能好多少。单看 0.551 的秩相关系数，猜不出这两个答案。</p>
  <p>在 <a href="/zh/blogs/baground/">BaGround 的抗体盲测</a>里，我们也碰到过类似的事。一个模型可以把整张表排得很好，却把第一个阳性排在第十二名。要是实验室只有十个名额，那一轮就一个也测不到了。</p>
</section>
