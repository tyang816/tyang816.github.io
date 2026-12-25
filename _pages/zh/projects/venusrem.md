---
permalink: /zh/blogs/venusrem/
title: "From high-throughput evaluation to wet-lab studies: advancing mutation effect prediction with a retrieval-enhanced model"
layout: venus-study
project: venusrem
section: overview
lang: zh-CN
alt_url: /blogs/venusrem/
description: "VenusREM 的 10 个实测候选中，8 个活性提高，3 个同时改善了热稳定性。只看 ProteinGym 排名，能猜到这些结果吗？"
keywords: ["VenusREM","ProteinGym","retrieval","wet-lab validation"]
redirect_from:
- /zh/projects/venusrem/
- /zh/pub/venusrem/
- /zh/project/venusrem/
---

<section class="post-lede" id="overview">
  <p>如果同事问我，VenusREM 挑出的 10 个候选里，有几个在实验室里表现更好，我会先问一句，你关心的是活性，还是活性和热稳定性得一起提高？</p>
  <p>只看活性，答案是 <strong>8 个</strong>。两项都看，答案是 <strong>3 个</strong>。这是同一批实验。我们在论文里花了不少篇幅讲排行榜，回过头看，我觉得这两个数更值得先讲。</p>
</section>

{% include venus-figure.html id="stats" %}

<section class="post-section" id="lab">
  <h2>同样是 10 个候选，为什么会有两种答案？</h2>
  <p>我们在一组 DNA 聚合酶实验里评估了 VenusREM 给出的候选。论文图 3d 和 3e 并排放了两张图。第一张看活性，第二张看热稳定性。两张图都拿实验的起始模板 C3 做参照。</p>
  {% include venusrem-results.html %}
  <p>8 个活性提高的候选里，有 3 个的热稳定性也提高了。如果问“在活性提高的候选中，有多大比例两项都好”，答案变成了 3/8。这里用 3/10，是因为我们从实验一开始就把全部十个名额算了进去。</p>
  <p>这十个样本来自同一个研究对象。80% 描述的是这次实验中活性提高的比例。换一种蛋白质，或者换一个判定标准，结果都可能不同。</p>
</section>

<section class="post-section" id="ranking">
  <h2>总榜第一，也会在多数单项里拿不到第一</h2>
  <p>把视野放大到 ProteinGym。论文图 2a 统计了 217 组实验里每个模型排第几。VenusREM 的平均 Spearman 最高，拿到单组第一的次数是 49。换句话说，其余 168 组都另有模型排在它前面。</p>
  {% include venus-figure.html id="rem" title="19 个模型在 ProteinGym 上的排名" note="切到活性，再切到稳定性，看看 VenusREM 和 ProSST 的相对位置。这里保留论文表 1 的模型和数值，以蓝色标出 VenusREM。" source="表 1" %}
  <p>我会先对照 VenusREM 和 <a href="/zh/blogs/prosst/">ProSST</a>。全局分数是 0.518 和 0.507，相差 0.011。活性一栏的差距扩大到 0.023。到了稳定性，ProSST 反而以 0.653 略高于 VenusREM 的 0.649。结合、表达和生物体适应度三栏又是另一组差距。</p>
  <p>Spearman 衡量预测顺序和实测顺序有多接近。它需要整张表，无法从中直接读出，排在前面的十个里有几个会超过起始模板。</p>
</section>

<section class="post-section" id="retrieval">
  <h2>检索到底补了什么？</h2>
  <p>想象两个在结构里看起来很相似的位置。只看附近的形状，它们没什么分别。再去看同一家族已有的序列，一个位置在不同成员中几乎没变过，另一个位置却出现过好几种氨基酸。后一份信息来自这个家族的历史。</p>
  <p>ProSST 在预训练中学过序列和结构的关系。VenusREM 还会在预测时查阅当前蛋白质的同源序列比对。这也解释了为什么我们称它为零样本预测。家族序列提供了额外信息，但模型没有拿目标实验的活性标签来微调。</p>
  <p>要单独看检索的影响，<a href="https://academic.oup.com/bioinformatics/article/41/Supplement_1/i401/8199374">图 2b</a> 比总榜更合适。作者在随机抽出的 10% 验证子集上比较了不同的检索设置。几条曲线中有相当一段靠得很近。表 1 里的 0.011 是两套系统在完整基准上的差距，两张图回答的问题不同。</p>
</section>

<section class="post-section" id="limits">
  <h2>把两个结果放在一起读</h2>
  <p>如果现在有人问我，检索究竟多找到了几个阳性，前面的 8/10 仍然回答不了。我们知道最终名单的实测结果，却没有在相同条件下再测一份关闭检索后选出的名单。</p>
  <p>后来做 <a href="/zh/blogs/venusrar/">VenusRAR</a> 时，我们又碰到了这个问题。那篇文章把名单长度、找回实测前五名的比例和最好的单个结果拆开来讲。再往后，<a href="/zh/blogs/venusrem-harness/">VenusREM-Harness</a> 把比较对象扩展到 71 种配置。每个点都保留同一模型校正前后的两份成绩，这样就可以直接看哪一类模型从校正中受益。</p>
</section>
