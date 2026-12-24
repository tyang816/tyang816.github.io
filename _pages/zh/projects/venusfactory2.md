---
permalink: /zh/blogs/venusfactory2/
title: "Self-evolving AI agents for protein discovery and directed evolution"
layout: venus-study
project: venusfactory2
section: overview
lang: zh-CN
alt_url: /blogs/venusfactory2/
description: "VenusFactory2 在 VenusAgentEval 项目级评测中得到 78.8 分。比较 12 个系统在三类问题上的表现，看看评审怎样打分，以及分数能说明什么。"
keywords: ["VenusFactory2","VenusAgentEval","AI agents","protein discovery","directed evolution"]
redirect_from:
- /zh/projects/venusfactory2/
- /zh/pub/venusfactory2/
- /zh/project/venusfactory2/
---

<section class="post-lede" id="overview">
  <p>VenusAgentEval 里有 30 道项目级的题，VenusFactory2 得了 78.8 分。那它独立做完了多少个项目？</p>
  <p>光看 78.8，算不出来。</p>
  <p>假如你把同一个研究问题交给两位同学，一位给了一份很完整的计划，另一位还附上了查到的文献、实际跑过的代码和对结果的解释。你大概能判断哪份回答更有说服力。至于项目最后能不能做成，还得等实验结果。读这篇论文时，我想把这两件事分开讲。</p>
</section>

{% include venus-figure.html id="stats" %}

<section class="post-section" id="agent">
  <h2>题目越复杂，分差就越大吗？</h2>
  <p>我们先让四个语言模型拟了 400 道题，初筛后留下 200 道，再由三位生物学博士独立审核。最后的 148 道题分成三组。58 道问答题侧重查清一件事，60 道任务题要求串起几步分析，剩下 30 道项目题还要考虑研究计划和前后约束。</p>
  {% include venus-figure.html id="agent" title="12 个系统在三类题上各得了多少分？" note="选中一个模型，再切换题目类型，就能跟着它看排名。三组用的是不同的题，分数取自论文图 1d。" source="图 1d" p=2 %}
  <p>VenusFactory2 和第二名差得最多的是问答题，88.8 对 67.1，差了 21.7 分。到了任务题，Gemini 3 Pro 追到只差 3.5 分。项目题的第二名换成了 Claude 3.7 Sonnet，差距是 7 分。</p>
  <p>再点一下 DeepSeek-V3.1。它在任务题上得了 67.2 分，项目题只得了 18.2 分。可同一张图里，DeepSeek-Chat 却从 60.7 升到 66.4。两组题的内容不同，要弄明白前一个模型究竟在哪一步出了问题，还得翻回具体的回答。</p>
  <p>这里还藏着一个比较条件。九个通用模型答题时关闭了外网访问。另两个智能体 ProtAgent 和 SciToolAgent 虽然接入了和 VenusFactory2 相同的计算工具库，但按<a href="https://arxiv.org/pdf/2603.27303v1#page=15">论文方法部分</a>的描述，它们用 GPT-4o 做推理，VenusFactory2 用的是 Claude 3.7 Sonnet。要量出分工协作本身的贡献，我还想看一组连底层模型也相同的对照。</p>
</section>

<section class="post-section" id="score">
  <h2>赢一场，能拿多少分？</h2>
  <p>每道题都让 12 个系统作答，再把答案两两配对。第一位评审由 GPT-4o-mini 担任，它先逐项写出判断依据，检查科学事实、证据和推理能否对得上。另一位评审再根据这些意见判定哪一份更好。</p>
  <p>每个系统都要和另外 11 个比。先数它赢了几场，按胜场排出这一题的名次，再用名次给胜场打个折。第一名的胜场全部计入，第四名只计入四分之三。最后再对同类题目的加权得分取平均。</p>
  <div class="figure-card rank-demo" hidden>
    <label for="judge-rank">拖动名次，看看胜场按多大比例计入</label>
    <input id="judge-rank" type="range" min="1" max="12" value="4" step="1">
    <output id="rank-result" for="judge-rank" aria-live="polite"></output>
    <div class="meter" aria-hidden="true"><span id="rank-meter"></span></div>
    <p class="figure-note">这里仅演示排名权重。实际得分还要乘以胜场数。<a href="https://arxiv.org/pdf/2603.27303v1#page=15">公式 4</a></p>
  </div>
  <p>现在可以回到开头了。假设 12 份回答都漏掉了一项关键证据，两两比较仍然可以排出第一名。反过来，即便几份回答都够好，评审也会在它们之间分出高下。所以 78.8 分说明了 VenusFactory2 在这组对手中的相对表现。拿它乘以 30 去估算做成了多少个项目，就把相对得分当成了完成率。</p>
</section>

<section class="post-section" id="tools">
  <h2>题目里的“自我进化”，到底变了什么？</h2>
  <p>在 <a href="/zh/blogs/venusfactory/">第一版 VenusFactory</a> 里，研究者知道要做什么分析，再去选相应的工具。第二版遇到的问题往往更早一步。研究者描述了想弄清的事，现有工具能回答的却只是其中一部分。剩下的怎么办？</p>
  <p>论文里有个很直观的例子。系统收到一项致敏性预测需求，检查工具库时发现缺了这个功能。机器学习智能体为此写了程序，把得到的预测模型封装成可重复调用的工具。下一个人再问同类问题，工具库里就多了一个选项。这是标题里 <em>self-evolving</em> 的具体含义。负责对话的语言模型本身没有因此更新权重。</p>
  <p>另外三个角色也各有分工。负责项目的智能体要找研究者问清楚限制条件，计算生物学智能体要核对现有工具能回答哪些问题。最后，负责审阅的智能体拿着运行日志和结果，一项项检查报告里的说法。对我来说，最值得保留的是这份记录。有了它，读者能查到报告里的一句话究竟来自哪一次计算。</p>
</section>

<section class="post-section" id="cases">
  <h2>找回一个已知答案，能证明什么？</h2>
  <p><a href="https://arxiv.org/pdf/2603.27303v1#page=4">图 2</a> 里有两个例子。第一个例子里，系统找回了已有研究报道的 PET 水解酶 KbPETase。因为事先知道答案，我们有办法核对它有没有找到目标。如果把这件事写成发现了一种新酶，读者就会高估这次验证的范围。</p>
  <p>第二个例子里，研究者关心的是 VHH 抗体多处变化同时出现时的表现，手头的工具却只给出了单处变化的分数。系统补上了一段分析，论文再把预测与已有实验数据对照。这个案例让我看到，工具确实可以运行成功，同时只回答了原问题的一半。</p>
  <p>所以再看那 30 道项目题，我最想多读一页材料。挑一道题，把最初的要求、实际跑出的结果和最后写进报告的结论并排放好。看看从哪一句开始，作者还欠读者一个实验。</p>
</section>
