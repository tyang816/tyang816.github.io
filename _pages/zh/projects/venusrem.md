---
permalink: /zh/blogs/venusrem/
title: "把进化检索写进零样本突变打分"
layout: default
project: venusrem
section: overview
lang: zh-CN
alt_url: /blogs/venusrem/
author_profile: true
description: VenusREM 在同一个零样本打分循环里，把预训练的序列–结构 logits 和检索到的多序列比对融合在一起。脚本里的 --alpha 0 用来单独关掉检索。2025 年 4 月，它在 ProteinGym Substitution 上排第一。
redirect_from:
- /zh/projects/venusrem/
- /zh/pub/venusrem/
- /zh/project/venusrem/
---

<header class="project-hero">
  <p class="project-kicker">ISMB/ECCB 2025 · Bioinformatics</p>
  <h1>把进化检索写进零样本突变打分</h1>
  <p class="project-lede">
    VenusREM 在同一个零样本打分循环里，把预训练的序列–结构 logits 和检索到的多序列比对融合在一起。脚本里的 <code>--alpha 0</code> 用来单独关掉检索。2025 年 4 月，它在 ProteinGym Substitution 上排第一。
  </p>
  <p class="project-authors">
    Yang Tan, Ruilin Wang, Banghao Wu, Liang Hong, Bingxin Zhou
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://academic.oup.com/bioinformatics/article/41/Supplement_1/i401/8199374" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusREM" target="_blank" rel="noopener noreferrer">代码</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/datasets/AI4Protein/VenusREM" target="_blank" rel="noopener noreferrer">数据集</a>
    <a class="project-btn project-btn--ghost" href="https://proteingym.org/benchmarks" target="_blank" rel="noopener noreferrer">ProteinGym</a>
    <a class="project-btn project-btn--ghost" href="{{ '/blogs/venusrem/leaderboard/' | relative_url }}">排行榜</a>
  </div>
</header>

<p>
  序列模型和结构模型已经可以在没有实验监督的情况下给点突变打分：<a href="{{ '/zh/blogs/protssn/' | relative_url }}">ProtSSN</a> 不靠比对抓住局部几何，<a href="{{ '/zh/blogs/prosst/' | relative_url }}">ProSST</a> 则把局部结构离散成词，和序列放在一起建模。但在真实的蛋白质工程里，研究者手边往往还有第三份高信号材料：一份深度多序列比对（MSA），记下这个家族在每个位点上进化实际容许什么。把这份进化记录留在外面，打分器就只能凭一条序列和一个折叠来判断突变。
</p>
<p>
  VenusREM 补上这个缺口，并且严格保持零样本：不用实验数据做微调。检索到的进化统计作为一项明确的重加权，在同一次计算里和预训练模型的 logits 融合。打分脚本把 <code>--alpha 0</code> 做成内置的消融开关：关掉 MSA 重加权，就干净地回到 ProSST 式的分数。于是「有检索」和「没有检索」是同一条流水线里可以直接比较的两份输出，包括带进湿实验的那份候选排序。
</p>

<section class="project-section">
  <h2>打分流水线里有什么</h2>
  <p>
    跑 VenusREM 需要野生型序列、一份可靠的结构、一份同源比对，以及目标突变列表。仓库把这些输入组织成一条轻量、可脚本化的流水线（预处理好的 ProteinGym v1 数据包在<a href="https://huggingface.co/datasets/AI4Protein/VenusREM" target="_blank" rel="noopener noreferrer">数据集</a>里）：
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>组件</th>
          <th>格式 / 工具</th>
          <th>在流水线中的作用</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>结构词</td>
          <td>在可信的三维结构上运行 <code>get_struc_seq.py</code></td>
          <td>把局部结构上下文编码成离散词</td>
        </tr>
        <tr>
          <td>检索到的比对</td>
          <td>用 JackHMMER 对 UniRef100（EVCouplings 的 <code>.a2m</code>），或 ColabFold 的 <code>.a3m</code></td>
          <td>提供位点上的同源家族频率</td>
        </tr>
        <tr>
          <td>突变表</td>
          <td>实验测定表，或用 <code>get_sav.py</code> 做全单点扫描</td>
          <td>划定要打分的替换空间</td>
        </tr>
        <tr>
          <td>零样本打分</td>
          <td><code>compute_fitness.py</code>（<code>--alpha 0</code> 关闭 MSA 重加权）</td>
          <td>把 PLM logits 和 MSA 上下文融合，或跑无比对的对照</td>
        </tr>
      </tbody>
    </table>
  </div>
  <figure class="project-figure">
    <img src="{{ '/images/papers/venusrem.png' | relative_url }}" alt="VenusREM 总览" loading="lazy">
    <figcaption>VenusREM 总览。VenusREM 把预训练蛋白质语言模型的 logits 和检索到的 MSA 上下文融合，为零样本适应度预测给点突变打分。</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>在 ProteinGym 上把增益单独拆出来</h2>
  <p>
    在 ProteinGym 的偏差校正汇总协议下，带上完整检索的分数让 VenusREM 在 2025 年 4 月的 ProteinGym Substitution 上排第一。公开基准会持续更新，实时名次请直接看 <a href="https://proteingym.org/benchmarks" target="_blank" rel="noopener noreferrer">ProteinGym</a>；项目<a href="{{ '/blogs/venusrem/leaderboard/' | relative_url }}">排行榜</a>则记录家族内部的受控比较。
  </p>
  <p>
    这个基准跃升有信息量，是因为对照就在同一个脚本里。把 <code>--alpha</code> 从 0 拨到完整检索，可以看出增益直接来自把同源比对上下文写进 logits，而不是换成另一个无关架构，或在新数据上重新训练。
  </p>
</section>

<section class="project-section">
  <h2>结构是否可信、MSA 浅不浅，以及接下来</h2>
  <p>
    VenusREM 同时依赖结构词和同源计数，所以什么时候该用它，有两条实际边界：
  </p>
  <ul>
    <li><strong>结构质量要紧。</strong>VenusREM 需要一份你信任的折叠；不准确的结构会给出看起来很有把握、其实会误导的结构词。</li>
    <li><strong>比对深度决定用哪个模型。</strong>蛋白家族有深 MSA 时，VenusREM 最合适。比对很浅或根本没有时，流程应退回到 <a href="{{ '/zh/blogs/protssn/' | relative_url }}">ProtSSN</a> 这种靠几何、不比对的打分。</li>
  </ul>
  <p>
    把检索绑在单个打分器里，证明了显式进化融合的价值，也直接指向下一步：把比对调整从这一个模型里拿出来，让它能套到任意冻结的蛋白质基础模型上。那个与具体模型无关的解耦设计，就是后来的 <a href="{{ '/zh/blogs/venusrem-harness/' | relative_url }}">VenusREM-Harness</a>。
  </p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>如果使用 VenusREM，请引用：</p>
  <div class="project-cite">
<pre><code>@article{tan2025venusrem,
    author = {Tan, Yang and Wang, Ruilin and Wu, Banghao and Hong, Liang and Zhou, Bingxin},
    title = {From high-throughput evaluation to wet-lab studies: advancing mutation effect prediction with a retrieval-enhanced model},
    journal = {Bioinformatics},
    volume = {41},
    number = {Supplement_1},
    pages = {i401-i409},
    year = {2025},
    doi = {10.1093/bioinformatics/btaf189}
}</code></pre>
  </div>
</section>
