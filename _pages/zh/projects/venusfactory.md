---
permalink: /zh/blogs/venusfactory/
title: "把蛋白质数据检索和语言模型微调统一起来"
layout: default
project: venusfactory
section: overview
lang: zh-CN
alt_url: /blogs/venusfactory/
author_profile: true
description: VenusFactory 补上从放出的检查点到可复现实验之间的工程缺口，把 40 多个数据集和 40 多个蛋白质语言模型收进同一套工具。
redirect_from:
- /zh/projects/venusfactory/
- /zh/pub/venusfactory/
- /zh/project/venusfactory/
---

<header class="project-hero">
  <p class="project-kicker">ACL Demo 2025</p>
  <h1>把蛋白质数据检索和语言模型微调统一起来</h1>
  <p class="project-lede">
    VenusFactory 补上从放出的检查点到可复现实验之间的工程缺口，把 40 多个数据集和 40 多个蛋白质语言模型收进同一套工具。
  </p>
  <p class="project-authors">
    Yang Tan, Chen Liu, Jingyuan Gao, Banghao Wu, Mingchen Li, Ruilin Wang, Lingrong Zhang, Huiqun Yu, Guisheng Fan, Liang Hong, Bingxin Zhou
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://aclanthology.org/2025.acl-demo.23/" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">演示</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusFactory" target="_blank" rel="noopener noreferrer">代码</a>
    <a class="project-btn project-btn--ghost" href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">VenusFactory2</a>
  </div>
</header>

<p>
  放出一个模型检查点，交接通常还没有结束。任何人想在已发表的蛋白质语言模型上继续做，仍然得自己去找底层数据集、重建评测划分，再从头写一遍训练样板。这种重复的准备工作，是计算研究者和湿实验生物学家都会停下来的地方：每个新的蛋白任务，在建模真正开始之前，都先变成一个新的工程项目。
</p>
<p>
  <a href="https://github.com/ai4protein/VenusFactory" target="_blank" rel="noopener noreferrer">VenusFactory</a> 在 ACL 2025 System Demonstrations 上展示，把这些零散的胶水代码收成一条可复用的流水线。它覆盖 40 多个数据集和 40 多个蛋白质语言模型，给 <a href="{{ '/zh/blogs/venusx/' | relative_url }}">VenusX</a>、<a href="{{ '/zh/blogs/venusrem/' | relative_url }}">VenusREM</a>、<a href="{{ '/zh/blogs/prosst/' | relative_url }}">ProSST</a> 和 <a href="{{ '/zh/blogs/protssn/' | relative_url }}">ProtSSN</a> 的工作流提供同一套管道。
</p>

<section class="project-section">
  <h2>三件工程上的事，一条共用流水线</h2>
  <p>
    不必为每个基准和检查点各维护一套脚本。VenusFactory 把端到端的本地流程收成三个互相配合的模块：
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>模块</th>
          <th>它把什么标准化</th>
          <th>怎么跑</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>数据检索</td>
          <td>按目标蛋白任务直接拉取结构化数据集</td>
          <td>统一的任务配置</td>
        </tr>
        <tr>
          <td>标准化评测</td>
          <td>在同一套划分约定下跑评测，使不同运行之间的差别干净地落在模型和任务上</td>
          <td>可复现的评测脚本</td>
        </tr>
        <tr>
          <td>模块化微调</td>
          <td>适配 40 多个预训练 PLM，不用重写训练循环</td>
          <td>命令行，或无代码的 Gradio 界面</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p>
    两套界面兼顾上手和控制：无代码的 Gradio 视图给出从数据走到训练好的模型所需的标准配置开关；仓库脚本则保留复现论文级设置所需的更细旗标。
  </p>
  <figure class="project-figure">
    <img src="{{ '/images/papers/venusfactory.png' | relative_url }}" alt="VenusFactory" loading="lazy">
    <figcaption>VenusFactory。一套集成的蛋白质工程系统，把数据检索、标准化评测和模块化 PLM 微调连在一起，覆盖 40 多个数据集和 40 多个预训练模型。</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>为覆盖面和可比性而建</h2>
  <p>
    VenusFactory 被有意做成基础设施，而不是去追单个任务的榜首。任何一个任务已发表的最高分，自然仍属于那个任务原来的专门论文。「40 多个数据集和 40 多个模型」给出的是覆盖面和可比性：研究者可以通过配置在几十个蛋白任务之间移动，而不必从零重建流水线，并在共享的划分约定下把模型放在同一基准上比较。
  </p>
</section>

<section class="project-section">
  <h2>从本地工具到浏览器智能体</h2>
  <p>
    把检索、评测和微调收成一条本地管道，下一步就是完全不用安装本地环境，也能做蛋白发现和定向进化。这个浏览器里的体验现在在 <a href="https://venusfactory.bio" target="_blank" rel="noopener noreferrer">venusfactory.bio</a>，也就是 <a href="{{ '/zh/blogs/venusfactory2/' | relative_url }}">VenusFactory2</a>。
  </p>
  <p>
    两套系统仍按不同需求同时存在。VenusFactory 给希望在本地完全掌控数据、划分和微调的研究者，仓库是 <a href="https://github.com/ai4protein/VenusFactory" target="_blank" rel="noopener noreferrer">ai4protein/VenusFactory</a>。VenusFactory2 通过网页智能体编排发现和进化。引用我们的工作时，开源工具包请引这篇 ACL 2025 Demo 论文，网页智能体请引 <a href="{{ '/zh/blogs/venusfactory2/' | relative_url }}">2026 年的技术报告</a>。
  </p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>如果使用 VenusFactory，请引用 ACL Demo 论文：</p>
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
