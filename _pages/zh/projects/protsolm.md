---
permalink: /zh/blogs/protsolm/
title: "把序列、折叠和化学在溶解度预测里拆开"
layout: default
project: protsolm
section: overview
lang: zh-CN
alt_url: /blogs/protsolm/
author_profile: true
description: ProtSolM 把序列上下文、ProtSSN 的结构编码和一组显式理化特征合在一起，在表达之前预测溶解度，并让结构置信度（pLDDT）看得见、查得到。
redirect_from:
- /zh/projects/protsolm/
- /zh/pub/protsolm/
- /zh/project/protsolm/
---

<header class="project-hero">
  <p class="project-kicker">IEEE BIBM 2024 · 多模态 · 溶解度</p>
  <h1>把序列、折叠和化学在溶解度预测里拆开</h1>
  <p class="project-lede">
    ProtSolM 把序列上下文、ProtSSN 的结构编码和一组显式理化特征合在一起，在表达之前预测溶解度，并让结构置信度（pLDDT）看得见、查得到。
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

<p>
  一条蛋白能不能留在溶液里，从来不是由单一信号决定的。溶解度同时随着净电荷、疏水性、溶剂暴露表面积，以及折叠构象本身好不好而变。只看序列的模型完全看不到表面几何和折叠质量；把一切折进一个不透明的预训练嵌入，又会看不清到底是哪个物理因素推动了预测。
</p>
<p>
  ProtSolM 在 IEEE BIBM 2024 上展示，在表达、纯化和制剂之前预测溶解度，并且让这些信号在结构上保持分开。它不把一切塌进一个黑盒表示，而是融合三种不同的视角：即使其中一路很吵，另外两路仍能撑住判断，每一路信号的贡献也仍然可以解释。
</p>

<section class="project-section">
  <h2>三种视角，一条可复现的流水线</h2>
  <p>
    ProtSolM 把序列、学到的三维结构，以及显式的生物物理描述符送进一个多模态融合头。评测在 PDBSol 以及 ExternalTest 留出划分上进行，两个基准的 ESMFold 预测结构都放在 <a href="https://huggingface.co/datasets/tyang816/ProtSolM_ESMFold_PDB" target="_blank" rel="noopener noreferrer">Hugging Face</a> 上。自定义数据（一份 PDB 结构配一张 CSV 表）走完全相同的三脚本流水线：
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>模态 / 阶段</th>
          <th>组件与入口</th>
          <th>在 ProtSolM 里的作用</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>序列视角</td>
          <td>残基级的链上下文</td>
          <td>抓住多肽上的进化和序列模式</td>
        </tr>
        <tr>
          <td>结构视角</td>
          <td><a href="{{ '/zh/blogs/protssn/' | relative_url }}">ProtSSN</a> 编码（默认从 <code>k20_h512</code> 微调）</td>
          <td>编码每个残基周围的局部三维几何</td>
        </tr>
        <tr>
          <td>显式化学与折叠质量</td>
          <td>组成、GRAVY、二级结构组成、氢键、暴露残基比例、pLDDT 及相关描述符</td>
          <td>让生物物理性质和折叠置信度在黑盒嵌入之外直接可测</td>
        </tr>
        <tr>
          <td>工作流脚本</td>
          <td><code>get_feature.py</code> → <code>run_ft.py</code> → <code>eval.py</code></td>
          <td>在 PDBSol、ExternalTest 或自定义 PDB/CSV 上做特征提取、微调和评测</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p>
    把流水线用到自定义蛋白时，输入结构和实验标签必须对应完全相同的序列，结构编码和显式描述符才能和目标实验对齐。
  </p>
</section>

<section class="project-section">
  <h2>让折叠置信度看得见</h2>
  <p>
    核心实验比较的是只看序列的基线，和序列、三维折叠、显式化学的完整多模态融合（完整数值提高见 IEEE BIBM 2024 的结果表）。
  </p>
  <p>
    和基准比较同样重要的是归因是否清楚。pLDDT 量的是预测折叠的置信度，不是一种直接的化学性质。溶解度模型可以悄悄倚靠「这个预测折叠看起来可靠」——在某些数据集上，这个信号和溶解度相关。把 pLDDT 放在显式特征向量里，和氨基酸组成、GRAVY 分开，这种依赖就直接露出来，研究者可以核对一次预测是表面化学在驱动，还是折叠置信度在驱动。
  </p>
</section>

<section class="project-section">
  <h2>把这三路拆分用到别处</h2>
  <p>
    把蛋白质性质预测看成三个明确的问题——序列里有什么、折叠长什么样、这个折叠有多可信——给多模态模型一份更干净的诊断约定。溶解度之外，同一套三视角也自然延伸到其他和表达、可制造性有关、且序列、结构与折叠可靠性会互相作用的性质上。
  </p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>如果使用 ProtSolM，请引用：</p>
  <div class="project-cite">
<pre><code>@inproceedings{tan2024protsolm,
  title={Protsolm: Protein solubility prediction with multi-modal features},
  author={Tan, Yang and Zheng, Jia and Hong, Liang and Zhou, Bingxin},
  booktitle={2024 IEEE International Conference on Bioinformatics and Biomedicine (BIBM)},
  pages={223--232},
  year={2024},
  organization={IEEE}
}</code></pre>
  </div>
</section>
