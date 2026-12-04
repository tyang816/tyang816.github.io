---
permalink: /zh/blogs/venusfactory/
title: "检索和微调被整套收进同一套蛋白工具"
layout: default
project: venusfactory
section: overview
lang: zh-CN
alt_url: /blogs/venusfactory/
author_profile: true
description: VenusFactory——一体化蛋白质工程系统（ACL Demo 2025），并由 VenusFactory2 扩展至 Web。
redirect_from:
- /zh/projects/venusfactory/
- /zh/pub/venusfactory/
- /zh/project/venusfactory/
---

<header class="project-hero">
  <p class="project-kicker">ACL Demo 2025</p>
  <h1>检索和微调被整套收进同一套蛋白工具</h1>
  <p class="project-lede">
    这套工具针对的缺口，是从论文检查点到一份数据、一种划分、一次微调之间的距离。覆盖是 40 多个数据集和 40 多个蛋白质语言模型。
  </p>
  <p class="project-authors">
    Yang Tan, Chen Liu, Jingyuan Gao, Banghao Wu, Mingchen Li, Ruilin Wang, Lingrong Zhang, Huiqun Yu, Guisheng Fan, Liang Hong, Bingxin Zhou
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://aclanthology.org/2025.acl-demo.23/" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">演示</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusFactory" target="_blank" rel="noopener noreferrer">代码</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusFactory2" target="_blank" rel="noopener noreferrer">VF2</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>背景</h2>
<p>一篇论文放出检查点之后，下一个人通常还要自己找数据、自己定划分、自己把训练循环再写一遍。计算的人和做蛋白的人就停在这些手续上。</p>
  <h2>为什么这么做</h2>
<p>把三件事收成一个系统。检索按已知任务把数据拉过来。评测在同一套划分下跑，两次运行的差别落在模型和任务上。微调做成一个模块，命令行和 Gradio 都能走。</p>
  <h2>痛点和意义</h2>
<p>痛点是每个任务都像一次从零开始的工程。意义是同一个人可以顺着同一套管道碰到很多蛋白任务，包括 VenusX、VenusREM、ProSST 和 ProtSSN 的工作流。</p>
  <h2>做了什么</h2>
<p>这是 ACL Demo 的 VenusFactory。覆盖是 40 多个数据集和 40 多个蛋白质语言模型。代码在 <a href="https://github.com/ai4protein/VenusFactory" target="_blank" rel="noopener noreferrer">ai4protein/VenusFactory</a>。</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/venusfactory.png' | relative_url }}" alt="VenusFactory：数据检索与 PLM 微调的一体化蛋白质工程" loading="lazy">
  <figcaption>VenusFactory 统一数据检索、基准评测与模块化 PLM 微调，服务蛋白质工程工作流。</figcaption>
</figure>
  <h2>效果</h2>
<p>效果是这条路径通了：从数据，到统一约定下的评测，再到一次可复用的微调。每个任务自己发表过的最好数字，仍在那个任务的论文里。40 多个说的是同一个人够得着的范围。</p>
  <h2>分析</h2>
<p>仓库解决的是管道。它把“找数据、定划分、写训练”从每次重来变成一次配置。无代码界面覆盖的是这条路径上的常用开关，论文脚本里更细的旗标仍以仓库为准。</p>
  <h2>需要关注</h2>
<p>演示站 <a href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">venusfactory.bio</a> 现在打开的是后来的网页产品 <a href="{{ '/zh/blogs/venusfactory2/' | relative_url }}">VenusFactory2</a>。引工具箱用这篇 ACL Demo，引浏览器里的智能体用 2026 年的报告。</p>
  <h2>未来启发</h2>
<p>工具箱把任务收进同一条管道之后，下一步就是让人不用先装环境也能走完发现和定向进化。那是网页那一套要接的事。</p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>若使用 VenusFactory，请引用 ACL Demo 论文：</p>
  <div class="project-cite">
{% raw %}<pre><code>@inproceedings{tan-etal-2025-venusfactory,
    title = "{V}enus{F}actory: An Integrated System for Protein Engineering with Data Retrieval and Language Model Fine-Tuning",
    author = "Tan, Yang  and
      Liu, Chen  and
      Gao, Jingyuan  and
      Wu, Banghao  and
      Li, Mingchen  and
      Wang, Ruilin  and
      Zhang, Lingrong  and
      Yu, Huiqun  and
      Fan, Guisheng  and
      Hong, Liang  and
      Zhou, Bingxin",
    booktitle = "Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 3: System Demonstrations)",
    month = jul,
    year = "2025",
    address = "Vienna, Austria",
    publisher = "Association for Computational Linguistics",
    url = "https://aclanthology.org/2025.acl-demo.23/",
    doi = "10.18653/v1/2025.acl-demo.23",
    pages = "230--241"
}</code></pre>{% endraw %}
  </div>
</section>
