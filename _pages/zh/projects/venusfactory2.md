---
permalink: /zh/blogs/venusfactory2/
title: "蛋白发现和定向进化整段搬进了网页里的智能体"
layout: default
project: venusfactory2
section: overview
lang: zh-CN
alt_url: /blogs/venusfactory2/
author_profile: true
description: VenusFactory2——面向蛋白质工程的智能体就绪 Web 平台（arXiv:2603.27303）。
redirect_from:
- /zh/projects/venusfactory2/
- /zh/pub/venusfactory2/
- /zh/project/venusfactory2/
---

<header class="project-hero">
  <p class="project-kicker">平台 · arXiv 2026</p>
  <h1>蛋白发现和定向进化整段搬进了网页里的智能体</h1>
  <p class="project-lede">
    VenusFactory2 把数据、工具和 Venus / Prot* 模型放进免费网页。发现和定向进化从浏览器里的这一串调用开始。
  </p>
  <p class="project-authors">
    Yang Tan, Lingrong Zhang, Mingchen Li, Yuanxi Yu, Bozitao Zhong, Bingxin Zhou, Nanqing Dong, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">演示</a>
    <a class="project-btn project-btn--ghost" href="https://arxiv.org/abs/2603.27303" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusFactory2" target="_blank" rel="noopener noreferrer">代码</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>背景</h2>
<p>定向进化在纸面上是一串很清楚的决定：找到序列和结构，选一个打分器，列出突变，读排序，决定先合成什么。VenusFactory 把检索和微调收进了一个仓库，人还是得自己装环境、点名检查点、对照 README 找脚本。</p>
  <h2>为什么这么做</h2>
<p>真正卡住人的往往是这一圈手续。模型再准一点，也解决不了“第一次分数出现之前先把环境装好”。所以把这一圈挪到浏览器里：人说出蛋白和问题，playground 或 API 把已经接好的模型叫起来。</p>
  <h2>痛点和意义</h2>
<p>痛点是计算的人和做实验的人被环境隔开。意义是蛋白发现和定向进化可以从一次网页上的调用开始，数据、工具和 Venus / Prot* 模型待在同一个地方。</p>
  <h2>做了什么</h2>
<p>VenusFactory2 是这个网页产品，地址在 <a href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">venusfactory.bio</a>。里面有 playground、API，以及一个负责在工具之间做选择的智能体。技术报告是 <a href="https://arxiv.org/abs/2603.27303" target="_blank" rel="noopener noreferrer">arXiv:2603.27303</a>。接进去的包括测局部功能的 <a href="{{ '/zh/blogs/venusx/' | relative_url }}">VenusX</a>、有深比对时给突变打分的 <a href="{{ '/zh/blogs/venusrem/' | relative_url }}">VenusREM</a>、用结构词的 <a href="{{ '/zh/blogs/prosst/' | relative_url }}">ProSST</a>、不比对的 <a href="{{ '/zh/blogs/protssn/' | relative_url }}">ProtSSN</a>，以及排序之后审计短名单的 <a href="{{ '/zh/blogs/venusrar/' | relative_url }}">VenusRAR</a>。</p>

  <h2>效果</h2>
<p>这一轮的效果写在流程上。分数可以在没有本地 GPU 的情况下返回来。人要问的问题，和被叫起来的那个模型，开始对得上号。</p>
  <h2>分析</h2>
<p>值得看的是每个工具回答的问题不一样。VenusX 量局部功能。VenusREM 在比对深的时候给突变打分。ProSST 和 ProtSSN 都看序列和结构，一个把结构变成词，一个用几何适配器、不比对。VenusRAR 等排序出来再审计。智能体的好坏，就看它会不会按这个问题去排这个顺序。</p>
  <h2>需要关注</h2>
<p>功能标签和突变分数在实验里是两次不同的决定。调用的顺序一乱，返回来的东西会很完整，却对不上你要做的那一步。<a href="{{ '/zh/blogs/venusfactory/' | relative_url }}">VenusFactory</a> 仍是仓库里那套从数据到微调的系统，和这个网页是前后两套。</p>
  <h2>未来启发</h2>
<p>下一步是让智能体稳定地按问题选工具，并且把选择的理由留下来。人在浏览器里走完一圈之后，应该还能回到具体模型的页面，看那个分数是怎么来的。</p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>若使用 VenusFactory2，请引用技术报告：</p>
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
    ACL Demo 工具链论文见
    <a href="{{ '/zh/blogs/venusfactory/' | relative_url }}">VenusFactory</a>。
  </p>
</section>
