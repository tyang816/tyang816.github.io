---
permalink: /zh/blogs/ses-adapter/
title: "结构适配器大幅抬高了微调，也大幅缩短了训练"
layout: default
project: ses-adapter
section: overview
lang: zh-CN
alt_url: /blogs/ses-adapter/
author_profile: true
description: SES-Adapter：简洁、高效、可扩展的结构感知适配器，增强蛋白质语言模型（JCIM 2024）。
redirect_from:
- /zh/projects/ses-adapter/
- /zh/pub/ses-adapter/
- /zh/project/ses-adapter/
---

<header class="project-hero">
  <p class="project-kicker">Journal of Chemical Information and Modeling 2024</p>
  <h1>结构适配器大幅抬高了微调，也大幅缩短了训练</h1>
  <p class="project-lede">
    如果只需要一次更好的微调，完整的结构预训练是一笔大赌注。SES-Adapter 留下蛋白质语言模型，另加一条序列化的结构流。对照是同一骨架的普通微调。
  </p>
  <p class="project-authors">
    Yang Tan, Mingchen Li, Bingxin Zhou, Bozitao Zhong, Lirong Zheng, Pan Tan, Ziyi Zhou, Huiqun Yu, Guisheng Fan, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://pubs.acs.org/doi/10.1021/acs.jcim.4c00689" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/tyang816/SES-Adapter" target="_blank" rel="noopener noreferrer">代码</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>背景</h2>
<p>定位、功能、溶解度和注释这些标签，往往在模型看见三维上下文之后会变。为了这个变化去从头预训练一个结构大模型，成本落在预训练上，而你真正要的常常只是一次更好的微调。</p>
  <h2>为什么这么做</h2>
<p>骨架留着。旁边加一条结构 token 流，用跨模态注意力在微调时把几何送进残基状态，再交给下游的头。比较对象是同一个蛋白质语言模型的普通微调。</p>
  <h2>痛点和意义</h2>
<p>痛点是每换一个骨干就要重做一套结构融合。意义是 ESM2、ProtBert、ProtT5、Ankh 这些已经有的模型，都能在微调阶段接上结构，并且训练时间一起变短。</p>
  <h2>做了什么</h2>
<p>结构来自和序列对齐的 PDB 或 AlphaFold，序列化成 token，仓库里包括 ESM3 的结构分词路径。九个蛋白质语言模型、九个数据集、四类任务：定位、功能、溶解度和注释。配置用 JSON 或 CSV，或者一个 Hugging Face 数据集 id，然后跑 <code>train.py</code>。</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/ses-adapter.png' | relative_url }}" alt="SES-Adapter：结构序列化与 PLM 跨模态注意力" loading="lazy">
  <figcaption>SES-Adapter 通过跨模态注意力将序列化结构 token 注入 PLM，无需重设骨干网络。</figcaption>
</figure>
  <h2>效果</h2>
<p>相对普通微调，下游表现最高提高 11%，平均 3%。训练最快加速 1034%，平均 362%，收敛大约快一倍。显存仍跟着骨架走，README 里的实用配置是一块 24 GB 的 GPU。</p>
  <h2>分析</h2>
<p>11% 和 1034% 是最好的那一格。3% 和 362% 是这九乘九乘四的套件里更典型的变化。加速指的是微调的墙钟时间。任务用哪个指标，就用仓库里对应的那一个：accuracy、F1、MCC、AUROC、Spearman，或多标签的 <code>f1_max</code>。</p>
  <h2>需要关注</h2>
<p>选骨干的时候按显存选。适配器改变的是微调和结构如何见面，不会把一个大模型变成一个小模型。</p>
  <h2>未来启发</h2>
<p>结构可以在微调这一层进入已有的蛋白质语言模型，而不必每次都换基础模型。以后换新的骨干，仍然可以沿同一条“序列化结构、跨模态注意力、同一套对照”的路来看它值不值得加。</p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>若使用 SES-Adapter，请引用：</p>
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
