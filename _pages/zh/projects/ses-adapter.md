---
permalink: /zh/blogs/ses-adapter/
title: "在微调时把三维结构加进蛋白质语言模型"
layout: default
project: ses-adapter
section: overview
lang: zh-CN
alt_url: /blogs/ses-adapter/
author_profile: true
description: SES-Adapter 给已有的蛋白质语言模型接上序列化的结构流和跨模态注意力。相对普通微调，下游准确率平均提高 3%（最高 11%），微调平均加速 362%（最高 1034%）。
redirect_from:
- /zh/projects/ses-adapter/
- /zh/pub/ses-adapter/
- /zh/project/ses-adapter/
---

<header class="project-hero">
  <p class="project-kicker">Journal of Chemical Information and Modeling 2024 · 结构适配器 · 微调</p>
  <h1>在微调时把三维结构加进蛋白质语言模型</h1>
  <p class="project-lede">
    当你需要的只是一次更强的微调时，从头做完整的结构预训练是一笔很重的投入。SES-Adapter 给已有的蛋白质语言模型接上序列化的结构流和跨模态注意力。相对普通微调，下游准确率平均提高 3%（最高 11%），微调平均加速 362%（最高 1034%）。
  </p>
  <p class="project-authors">
    Yang Tan, Mingchen Li, Bingxin Zhou, Bozitao Zhong, Lirong Zheng, Pan Tan, Ziyi Zhou, Huiqun Yu, Guisheng Fan, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://pubs.acs.org/doi/10.1021/acs.jcim.4c00689" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/tyang816/SES-Adapter" target="_blank" rel="noopener noreferrer">代码</a>
  </div>
</header>

<p>
  下游的蛋白质性质——亚细胞定位、功能、溶解度和功能注释——一旦模型能看到三维结构上下文，常常会提高。但实际目标只是更好的下游适配时，从头预训练一个新的结构感知基础模型很贵；每来一个新的序列骨架就重做一套融合架构，也很快撑不住。
</p>
<p>
  SES-Adapter（Simple, Efficient, and Scalable Structure-Aware Adapter）发表于 <em>Journal of Chemical Information and Modeling</em>（2024）。它把三维几何带进已有的蛋白质语言模型，包括 ESM2、ProtBert、ProtT5 和 Ankh，而不必重新设计或重新预训练骨架。它不替换预训练模型，而是在微调层直接注入结构上下文，并和同一个骨架的普通微调头对头比较。
</p>

<section class="project-section">
  <h2>序列化的结构，遇上跨模态注意力</h2>
  <p>
    给定与目标序列对齐的 PDB 或 AlphaFold 结构，SES-Adapter 把三维结构上下文序列化成离散词（仓库里包含一条 ESM3 结构分词路径）。微调时，一个轻量的跨模态注意力适配器把这路结构流注入骨架的残基表示，再送进下游预测头。
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>组件</th>
          <th>配置 / 范围</th>
          <th>在流程中的作用</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>结构输入</td>
          <td>与序列对齐的 PDB 或 AlphaFold 模型，序列化成词（含 ESM3 结构分词路径）</td>
          <td>在一级序列之外提供三维几何上下文</td>
        </tr>
        <tr>
          <td>适配器融合</td>
          <td>跨模态注意力，接在未改动的 PLM 骨架上</td>
          <td>微调时把几何上下文带进残基状态</td>
        </tr>
        <tr>
          <td>评测组合</td>
          <td>9 个 PLM × 9 个数据集 × 4 类任务（定位、功能、溶解度、注释）</td>
          <td>在不同骨架和任务指标上检验泛化（accuracy、F1、MCC、AUROC、Spearman、多标签 f1_max）</td>
        </tr>
        <tr>
          <td>入口与硬件</td>
          <td>通过 <code>train.py</code> 使用 JSON/CSV 配置或 Hugging Face 数据集 ID</td>
          <td>在常规设置上直接跑；README 里的实际参照是一块 24 GB GPU</td>
        </tr>
      </tbody>
    </table>
  </div>
  <figure class="project-figure">
    <img src="{{ '/images/papers/ses-adapter.png' | relative_url }}" alt="SES-Adapter 总览" loading="lazy">
    <figcaption>SES-Adapter 总览。SES-Adapter 通过跨模态注意力，把序列化的结构词注入蛋白质语言模型，而不必重新设计骨架。</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>比普通微调收敛更快，提高也更稳</h2>
  <p>
    在 9 个模型、9 个数据集、4 类任务的评测组合上，接上 SES-Adapter 优于同一骨架的普通微调，同时大幅缩短墙上时钟的训练时间：
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>维度（相对普通微调）</th>
          <th>全组合平均</th>
          <th>最高的设定</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>下游表现</td>
          <td>+3%</td>
          <td>最高 +11%</td>
        </tr>
        <tr>
          <td>微调速度（墙上时钟）</td>
          <td>快 362%</td>
          <td>最高快 1034%</td>
        </tr>
        <tr>
          <td>收敛</td>
          <td>约快 2 倍</td>
          <td>—</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p>
    同时报告全组合平均和最高的那一格，是为了把日常能见到的提高和最好情况下的设定分开。硬件上有一条清楚的边界：SES-Adapter 改变的是微调如何吸收结构信号，并缩短训练时间，但不会把底下的骨架变小。峰值显存仍然跟着你选的 PLM 走，所以骨架要按手头的显存来选。
  </p>
</section>

<section class="project-section">
  <h2>骨架在换，这座桥还可以复用</h2>
  <p>
    把结构注入拆成微调时的适配器，结构建模就能跟着基础模型的更替搬走。每当放出一个更强的序列 PLM，同一套流程可以直接用，不必从头再预训练：把结构序列化，接上跨模态注意力，再和这个骨架的普通微调比较，看三维上下文在目标任务上是否划算。
  </p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>如果使用 SES-Adapter，请引用：</p>
  <div class="project-cite">
<pre><code>@article{tan2024ses-adapter,
  title={Simple, Efficient, and Scalable Structure-Aware Adapter Boosts Protein Language Models},
  author={Tan, Yang and Li, Mingchen and Zhou, Bingxin and Zhong, Bozitao and Zheng, Lirong and Tan, Pan and Zhou, Ziyi and Yu, Huiqun and Fan, Guisheng and Hong, Liang},
  journal={Journal of Chemical Information and Modeling},
  volume={64},
  number={16},
  pages={6338-6349},
  year={2024},
  publisher={American Chemical Society},
  doi={10.1021/acs.jcim.4c00689}
}</code></pre>
  </div>
</section>
