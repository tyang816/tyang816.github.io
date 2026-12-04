---
permalink: /zh/blogs/venusvaccine/
title: "保护性抗原被从其余抗原里大幅分开"
layout: default
project: venusvaccine
section: overview
lang: zh-CN
alt_url: /blogs/venusvaccine/
author_profile: true
description: VenusVaccine：双注意力免疫原性预测，支撑疫苗靶点筛选（ICLR 2025）。
redirect_from:
- /zh/projects/venusvaccine/
- /zh/pub/venusvaccine/
- /zh/project/venusvaccine/
---

<header class="project-hero">
  <p class="project-kicker">ICLR 2025</p>
  <h1>保护性抗原被从其余抗原里大幅分开</h1>
  <p class="project-lede">
    序列相似不是保护性的好代理。VenusVaccine 把细菌、病毒和肿瘤分成不同检查点，输入是序列、Foldseek、ESM3 和理化描述符。
  </p>
  <p class="project-authors">
    Song Li<sup>*</sup>, Yang Tan<sup>*</sup>, Song Ke, Liang Hong, Bingxin Zhou
    <br><span style="font-size:0.9em;">（* 共同一作）</span>
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://openreview.net/forum?id=hWmwL9gizZ" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/ai4protein/VenusVaccine" target="_blank" rel="noopener noreferrer">代码</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>背景</h2>
<p>选疫苗抗原时，人常先看序列像不像已知的保护性抗原。两条序列可以很像，免疫系统真正看见的表面却不一样。保护性是这个表面在免疫里起不起作用，不是编辑距离。</p>
  <h2>为什么这么做</h2>
<p>所以把序列、骨架的局部形状、三维构象的一种编码，以及氨基酸的理化描述符放在一起学。细菌、病毒和肿瘤的抗原分开拟合，因为它们在免疫里面对的问题不一样。</p>
  <h2>痛点和意义</h2>
<p>痛点是序列相似会把不该放在一起的抗原排到一起。意义是在做动物实验之前，先有一个按抗原类型分开的排序，把更可能有保护性的候选往前放。</p>
  <h2>做了什么</h2>
<p>PDB 经 <code>pdb2json.py</code> 收成一份 JSON，里面有氨基酸序列、Foldseek 的二级结构序列、ESM3 的结构编码，以及 E 描述符和 Z 描述符。ESM、BERT、Ankh 通过适配器提供序列特征，双注意力把这些流合在一起。推理是 <code>infer.py -i input.json -t Bacteria|Virus|Tumor</code>。</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/venusvaccine.png' | relative_url }}" alt="VenusVaccine 概览图" loading="lazy">
  <figcaption>VenusVaccine 通过序列、结构与理化多模态输入上的双注意力，分类保护性抗原。</figcaption>
</figure>
  <h2>效果</h2>
<p>输出是一个二分类标签和一个概率，用来在实验前排序。准确率、基线，以及“保护性”如何标注，写在论文的表里。ICLR 2025 的这篇把这套编码和三个检查点放在一起。</p>
  <h2>分析</h2>
<p>三个检查点是三次分开的拟合。Virus 的权重见过的是病毒抗原。拿去打一条肿瘤抗原，任务已经换了。Foldseek、ESM3 和理化描述符一起在，模型才是论文里的那一个。</p>
  <h2>需要关注</h2>
<p>概率用来排队。保护性本身要在免疫实验里测。选 <code>-t</code> 的时候按生物学问题选，按文件名选会悄悄换掉任务。</p>
  <h2>未来启发</h2>
<p>抗原筛选可以把表面和化学性质放在序列旁边，并且按病原类型分开建模型。后面的工作可以把这个排序接进实验设计，看排在前面的候选在免疫里是否真的更常成立。</p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>若使用 VenusVaccine，请引用：</p>
  <div class="project-cite">
{% raw %}<pre><code>@inproceedings{li2025immunogenicity,
title={Immunogenicity Prediction with Dual Attention Enables Vaccine Target Selection},
author={Song Li and Yang Tan and Song Ke and Liang Hong and Bingxin Zhou},
booktitle={The Thirteenth International Conference on Learning Representations},
year={2025},
url={https://openreview.net/forum?id=hWmwL9gizZ}
}</code></pre>{% endraw %}
  </div>
</section>
