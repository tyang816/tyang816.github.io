---
permalink: /zh/blogs/protsolm/
title: "序列、折叠和化学性质一起把溶解度拉了出来"
layout: default
project: protsolm
section: overview
lang: zh-CN
alt_url: /blogs/protsolm/
author_profile: true
description: ProtSolM：多模态序列、结构与特征融合的蛋白质溶解度预测（IEEE BIBM 2024）。
redirect_from:
- /zh/projects/protsolm/
- /zh/pub/protsolm/
- /zh/project/protsolm/
---

<header class="project-hero">
  <p class="project-kicker">IEEE BIBM 2024</p>
  <h1>序列、折叠和化学性质一起把溶解度拉了出来</h1>
  <p class="project-lede">
    溶解度随电荷、疏水性、暴露表面，以及预测折叠是否可信而变。ProtSolM 把这些留成不同的输入，融合时还能看出是哪一项在起作用。
  </p>
  <p class="project-authors">
    Yang Tan, Jia Zheng, Liang Hong, Bingxin Zhou
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://ieeexplore.ieee.org/document/10822310" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/tyang816/ProtSolM" target="_blank" rel="noopener noreferrer">代码</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/datasets/tyang816/ProtSolM_ESMFold_PDB" target="_blank" rel="noopener noreferrer">数据集</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>背景</h2>
<p>蛋白质能不能溶，和一串因素一起变：净电荷、疏水、表面暴露了多少、预测出来的折叠有多可信。一个预训练嵌入把这些搅在一个向量里之后，就很难看出是哪一项在推这个标签。</p>
  <h2>为什么这么做</h2>
<p>把三种视角分开送进去。序列是链上的上下文。结构用 ProtSSN 的编码，微调默认从 <code>k20_h512</code> 出发。第三种是人手列出来的向量：组成、GRAVY、二级结构组成、氢键、暴露残基比例、pLDDT 和相关项。每一种都可以自己错，融合仍然能用上另外两种。</p>
  <h2>痛点和意义</h2>
<p>痛点是溶解度的标签很综合，单看序列会漏掉折叠质量和表面。意义是表达、纯化和制剂之前，有一个把这些因素分开的预测，也知道模型在借预测结构的置信度。</p>
  <h2>做了什么</h2>
<p>评估在 PDBSol 上，并留了 ExternalTest。两套的 ESMFold 结构放在 Hugging Face。特征、微调和评估是 <code>get_feature.py</code>、<code>run_ft.py</code>、<code>eval.py</code>。自定义的 PDB 和 CSV 走同样三个脚本。</p>

  <h2>效果</h2>
<p>设计要比较的是只有序列，以及序列加上折叠再加上这组化学特征。相对纯序列的具体差值在论文的结果表里。</p>
  <h2>分析</h2>
<p>pLDDT 是这次预测结构的置信度。它推动分数时，模型用上了“这个折叠看起来可靠”，在一些集合上这和溶解度一起变化。把它留在显式向量里，这项依赖就看得见。</p>
  <h2>需要关注</h2>
<p>用自己的数据时，结构和标签要配得上同一条序列。把 pLDDT 的贡献和组成、GRAVY 的贡献分开看，才知道模型主要在靠哪一项。</p>
  <h2>未来启发</h2>
<p>性质预测可以把“序列里有什么”“折叠长什么样”“这次折叠有多可信”分成三路。溶解度之后，别的表达相关标签也可以沿这三路来检查。</p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>若使用 ProtSolM，请引用：</p>
  <div class="project-cite">
{% raw %}<pre><code>@inproceedings{tan2024protsolm,
  title={Protsolm: Protein solubility prediction with multi-modal features},
  author={Tan, Yang and Zheng, Jia and Hong, Liang and Zhou, Bingxin},
  booktitle={2024 IEEE International Conference on Bioinformatics and Biomedicine (BIBM)},
  pages={223--232},
  year={2024},
  organization={IEEE}
}</code></pre>{% endraw %}
  </div>
</section>
