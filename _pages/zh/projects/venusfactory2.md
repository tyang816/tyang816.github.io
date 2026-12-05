---
permalink: /zh/blogs/venusfactory2/
title: "蛋白发现与定向进化，由网页智能体来编排"
layout: default
project: venusfactory2
section: overview
lang: zh-CN
alt_url: /blogs/venusfactory2/
author_profile: true
description: VenusFactory2 把数据、生物信息学工具和 Venus / Prot* 模型家族放到免费的网页智能体、playground 和 API 后面，把多步计算蛋白质设计变成在浏览器里就能完成的流程。
redirect_from:
- /zh/projects/venusfactory2/
- /zh/pub/venusfactory2/
- /zh/project/venusfactory2/
---

<header class="project-hero">
  <p class="project-kicker">平台 · arXiv 2026</p>
  <h1>蛋白发现与定向进化，由网页智能体来编排</h1>
  <p class="project-lede">
    VenusFactory2 把数据、生物信息学工具和 Venus / Prot* 模型家族放到免费的网页智能体、playground 和 API 后面，把多步计算蛋白质设计变成在浏览器里就能完成的流程。
  </p>
  <p class="project-authors">
    Yang Tan, Lingrong Zhang, Mingchen Li, Yuanxi Yu, Bozitao Zhong, Bingxin Zhou, Nanqing Dong, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">网页演示</a>
    <a class="project-btn project-btn--ghost" href="https://arxiv.org/abs/2603.27303" target="_blank" rel="noopener noreferrer">技术报告</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusFactory2" target="_blank" rel="noopener noreferrer">代码</a>
  </div>
</header>

<p>
  纸面上，计算定向进化看起来是一条直线：取出序列和结构，选定打分模型，枚举变体，给候选排序，再决定合成什么。实际做的时候，这一圈很少能干净地开始。
</p>
<p>
  此前的 <a href="{{ '/zh/blogs/venusfactory/' | relative_url }}">VenusFactory</a> 工具包把检索和微调收进了同一个仓库，但要跑起来，仍然得配置本地环境、准备 GPU、对上检查点名称，再从 README 的脚本里翻。对做湿实验的生物学家来说，挡住他们的是这层安装成本，而不是基准上差两个点。模型更准，也抹不掉研究者拿到第一个能用的分数之前花掉的那些小时。
</p>
<p>
  <a href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">VenusFactory2</a> 把做模型的人和跑实验的人之间的空隙补上。它不再发另一套本地栈，而是把整段发现和进化循环放进浏览器：playground、API，以及直接接到数据、工具和预训练模型上的自主智能体，不需要本地 GPU。
</p>

<section class="project-section">
  <h2>把模型对上问题</h2>
  <p>
    蛋白质工程智能体有用，是因为它把每个生物学问题送到对的机制上。VenusFactory2 不把每条提示都当成同一种打分任务，而是把 Venus 和 Prot* 家族里各管一段信号、各处在流程不同阶段的专用模型接在一起：
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>工具</th>
          <th>主要作用</th>
          <th>信号与机制</th>
          <th>在循环中的阶段</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><a href="{{ '/zh/blogs/venusx/' | relative_url }}">VenusX</a></td>
          <td>局部功能预测</td>
          <td>残基尺度的功能性质</td>
          <td>发现与注释</td>
        </tr>
        <tr>
          <td><a href="{{ '/zh/blogs/venusrem/' | relative_url }}">VenusREM</a></td>
          <td>零样本突变打分</td>
          <td>序列 + 深度多序列比对（MSA）</td>
          <td>变体排序（深 MSA）</td>
        </tr>
        <tr>
          <td><a href="{{ '/zh/blogs/prosst/' | relative_url }}">ProSST</a></td>
          <td>序列–结构适应度打分</td>
          <td>序列配上离散结构词</td>
          <td>变体排序（看结构）</td>
        </tr>
        <tr>
          <td><a href="{{ '/zh/blogs/protssn/' | relative_url }}">ProtSSN</a></td>
          <td>无需比对的适应度打分</td>
          <td>序列 + 几何结构适配器（不需要 MSA）</td>
          <td>变体排序（浅比对或无比对）</td>
        </tr>
        <tr>
          <td><a href="{{ '/zh/blogs/venusrar/' | relative_url }}">VenusRAR</a></td>
          <td>排序之后的短名单审计</td>
          <td>初排之后的候选核对</td>
          <td>合成前的最终选择</td>
        </tr>
      </tbody>
    </table>
  </div>
</section>

<section class="project-section">
  <h2>真正的瓶颈是调用顺序</h2>
  <p>
    把模型放到网页界面后面并不难；让它们按可靠的顺序被调用才难。在实验室里，预测一个局部功能标签，和给一个点突变打分，导向的是完全不同的实验决定。家族 MSA 很浅时还去调用依赖比对的打分器，或者候选排序还不存在就先跑审计工具，都会把流程的逻辑打断。
  </p>
  <p>
    这是我们看得最紧的失败方式：智能体把工具顺序搞错时，它仍然可以交回一份看起来完整、写得很齐的报告，却悄悄跳过了研究者真正需要的那一步。所以智能体的价值，较少在于把一个个检查点包起来，更多在于把用户的实验问题和正确的工具链、执行顺序对齐。
  </p>
</section>

<section class="project-section">
  <h2>仓库和网页系统，以及接下来</h2>
  <p>
    <a href="{{ '/zh/blogs/venusfactory/' | relative_url }}">VenusFactory</a> 和 VenusFactory2 是互补的，不是互相替换。VenusFactory 仍是开源仓库，给希望从数据整理一直做到模型微调、并且完全在本地掌控的研究者。VenusFactory2 是建在这套基础上的网页系统，用来立刻、交互地跑起来。
  </p>
  <p>
    往后，我们关注的是透明、可审计的编排。智能体不该只是为问题选对工具，还应该留下它为什么这样选的明确记录。研究者在浏览器里走完一轮设计之后，应该能直接点进底层模型自己的页面，核对每一个分数到底是怎么产生的。
  </p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>如果使用 VenusFactory2，请引用技术报告：</p>
  <div class="project-cite">
{% raw %}<pre><code>@misc{tan2026venusfactory2,
  title={Self-evolving AI agents for protein discovery and directed evolution},
  author={Tan, Yang and Zhang, Lingrong and Li, Mingchen and Yu, Yuanxi and Zhong, Bozitao and Zhou, Bingxin and Dong, Nanqing and Hong, Liang},
  year={2026},
  eprint={2603.27303},
  archivePrefix={arXiv},
  primaryClass={q-bio.QM},
  url={https://arxiv.org/abs/2603.27303}
}</code></pre>{% endraw %}
  </div>
  <p>
    ACL Demo 工具包论文见
    <a href="{{ '/zh/blogs/venusfactory/' | relative_url }}">VenusFactory</a> 页面。
  </p>
</section>
