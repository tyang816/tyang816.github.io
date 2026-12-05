---
permalink: /zh/blogs/venusvaccine/
title: "不靠序列相似性，给保护性抗原排序"
layout: default
project: venusvaccine
section: overview
lang: zh-CN
alt_url: /blogs/venusvaccine/
author_profile: true
description: VenusVaccine 用双注意力把序列编码器、三维结构表示和理化描述符融合在一起，并为细菌、病毒和肿瘤抗原各保留一套检查点，在动物实验之前给候选排序。
redirect_from:
- /zh/projects/venusvaccine/
- /zh/pub/venusvaccine/
- /zh/project/venusvaccine/
---

<header class="project-hero">
  <p class="project-kicker">ICLR 2025 · 多模态 · 抗原筛选</p>
  <h1>不靠序列相似性，给保护性抗原排序</h1>
  <p class="project-lede">
    VenusVaccine 用双注意力把序列编码器、三维结构表示和理化描述符融合在一起，并为细菌、病毒和肿瘤抗原各保留一套检查点，在动物实验之前给候选排序。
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

<p>
  早期的疫苗抗原筛选，常常从和已知保护性靶点的序列一致性开始。这条捷径漏掉了底下的免疫学：两条蛋白序列可以很像，呈给免疫系统的表面却很不一样。保护性免疫应答的是暴露出来的构象和局部表面化学，不是编辑距离。所以按同源性排序，经常把在体内表现完全不同的候选放在一起。
</p>
<p>
  VenusVaccine 在 ICLR 2025 上展示，用一条多模态、按类别分开的排序流水线，替换掉序列相似性的经验规则。它不只凭一级序列判断抗原，而是把序列上下文、局部主链形状、三维构象和氨基酸理化性质放在一起建模，在实验开始之前，分别给细菌、病毒和肿瘤靶点做出与各自领域匹配的预测。
</p>

<section class="project-section">
  <h2>多模态输入与推理流水线</h2>
  <p>
    每个候选都从一份 PDB 结构出发，走两步：先把结构、序列和理化特征打进一份 JSON，再做双注意力推理。
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>阶段 / 流</th>
          <th>工具 / 组件</th>
          <th>在模型里的作用</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>特征提取</td>
          <td>对候选 PDB 运行 <code>pdb2json.py</code></td>
          <td>把氨基酸序列、Foldseek 二级结构序列（主链形状）、ESM3 三维结构编码，以及 E- / Z-描述符收进一份 JSON</td>
        </tr>
        <tr>
          <td>序列编码器</td>
          <td>经适配器接入的 ESM、BERT 和 Ankh</td>
          <td>抽出互补的序列级表示</td>
        </tr>
        <tr>
          <td>多模态融合</td>
          <td>双注意力</td>
          <td>把序列、结构和理化这几路一起整合</td>
        </tr>
        <tr>
          <td>推理</td>
          <td><code>infer.py -i input.json -t Bacteria|Virus|Tumor</code></td>
          <td>对所选抗原类别输出二分类标签和排序概率</td>
        </tr>
      </tbody>
    </table>
  </div>
  <figure class="project-figure">
    <img src="{{ '/images/papers/venusvaccine.png' | relative_url }}" alt="VenusVaccine 总览" loading="lazy">
    <figcaption>VenusVaccine 总览。VenusVaccine 用双注意力，在序列、结构和理化这几路多模态输入上区分保护性抗原。</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>为什么要三套分开的检查点</h2>
  <p>
    VenusVaccine 不把所有靶点倒进一个通用分类器，而是为 Bacteria、Virus 和 Tumor 抗原各拟合一套独立检查点，对应每个领域不同的免疫学问题。
  </p>
  <p>
    每套检查点只在自己的靶点类别上拟合，所以 <code>-t</code> 必须和真正要问的生物学问题对上：把肿瘤抗原送进病毒权重，任务会在无声中偏出分布。完整的基准准确率、基线比较，以及保护性抗原的标注标准，都在 ICLR 2025 论文的表里。
  </p>
</section>

<section class="project-section">
  <h2>给免疫实验排队</h2>
  <p>
    VenusVaccine 输出的概率用来排临床前队列，帮助团队决定哪些看起来可能有保护性的候选值得先做实验验证；真正的保护仍要在免疫实验里确认。把表面构象、理化上下文和按病原分开的建模放在一起，下游实验就能带一份更干净的短名单进动物试验。
  </p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>如果使用 VenusVaccine，请引用：</p>
  <div class="project-cite">
<pre><code>@inproceedings{li2025immunogenicity,
  title={Immunogenicity Prediction with Dual Attention Enables Vaccine Target Selection},
  author={Song Li and Yang Tan and Song Ke and Liang Hong and Bingxin Zhou},
  booktitle={The Thirteenth International Conference on Learning Representations},
  year={2025},
  url={https://openreview.net/forum?id=hWmwL9gizZ}
}</code></pre>
  </div>
</section>
