---
permalink: /zh/blogs/peta/
title: "在受控预训练下重新看蛋白质的默认分词器"
layout: default
project: peta
section: overview
lang: zh-CN
alt_url: /blogs/peta/
author_profile: true
description: 把一个氨基酸当成一个词，是设计选择，不是必须。PETA 在对齐的预训练和微调下，比较逐残基、BPE 和 Unigram，词表从 50 到 3,200，看词的粒度怎样同时改压缩和下游迁移。
redirect_from:
- /zh/projects/peta/
- /zh/pub/peta/
- /zh/project/peta/
---

<header class="project-hero">
  <p class="project-kicker">Journal of Cheminformatics 2024 · 分词 · 蛋白质迁移学习</p>
  <h1>在受控预训练下重新看蛋白质的默认分词器</h1>
  <p class="project-lede">
    把一个氨基酸当成一个词，是设计选择，不是必须。PETA 在对齐的预训练和微调下，比较逐残基、BPE 和 Unigram，词表从 50 到 3,200，看词的粒度怎样同时改压缩和下游迁移。
  </p>
  <p class="project-authors">
    Yang Tan, Mingchen Li, Ziyi Zhou, Pan Tan, Huiqun Yu, Guisheng Fan, Liang Hong
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://link.springer.com/article/10.1186/s13321-024-00884-3" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/mingchen-li/ProteinPretraining" target="_blank" rel="noopener noreferrer">代码</a>
  </div>
</header>

<p>
  几乎每个蛋白质语言模型都继承同一个默认：一个氨基酸等于一个词。这个约定让词表保持紧凑，预训练也围着单残基预测转，代价是大蛋白上的序列上下文很长。在自然语言处理里，子词分词用更大的词表换更短的序列，把常见片段合并成一个单元，既改变压缩，也改变模型预测的基本单位。
</p>
<p>
  因为「一个残基，一个词」成了未经检验的默认，很少有基准在其他条件都不动的情况下，单独看蛋白质模型改用子词之后到底发生了什么。PETA 发表于 <em>Journal of Cheminformatics</em>（2024）。它固定模型架构、预训练预算和微调配方，只改变分词器，于是压缩和预测粒度对下游迁移的影响可以单独、干净地量出来。
</p>

<section class="project-section">
  <h2>在分词器家族之间做受控比较</h2>
  <p>
    所有模型都在 <a href="https://github.com/mingchen-li/ProteinPretraining" target="_blank" rel="noopener noreferrer">ProteinPretraining</a> 上预训练，架构和计算预算大致对齐。比较的是逐残基基线，以及词表从 50 到 3,200 的 BPE 和 Unigram 子词分词器。下游适配走 <code>peta/train.py</code>，池化、数值精度和骨架更新规则在各词表之间保持一致，训练配方的差别不会混进比较。
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>组件</th>
          <th>配置 / 检查点</th>
          <th>在 PETA 里的作用</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>逐残基基线</td>
          <td><code>AI4Protein/deep_base</code>（词表大小 33）</td>
          <td>一个残基一个词的参照模型</td>
        </tr>
        <tr>
          <td>子词家族</td>
          <td><code>AI4Protein/deep_bpe_*</code>（BPE）和 <code>AI4Protein/deep_unigram_*</code>（Unigram），词表 50 到 3,200</td>
          <td>在预训练固定的前提下，改变序列压缩和预测单位</td>
        </tr>
        <tr>
          <td>分词效果</td>
          <td><code>MSLGAKPFGEKKFIEIKGRRM</code>（21 个残基）→ <code>M SLG AK PF GE KK FI EI KG RR M</code>（<code>deep_bpe_3200</code> 下 11 个词）</td>
          <td>把常见的局部模体压成跨多个残基的子词单元</td>
        </tr>
        <tr>
          <td>对齐的微调</td>
          <td>在 ProteinPretraining 派生的检查点上运行 <code>peta/train.py</code></td>
          <td>在所有词表上锁住池化、精度和骨架更新设置</td>
        </tr>
      </tbody>
    </table>
  </div>
  <figure class="project-figure">
    <img src="{{ '/images/papers/peta.png' | relative_url }}" alt="PETA 总览" loading="lazy">
    <figcaption>PETA 总览。PETA 在对齐的预训练和微调协议下，比较逐残基和子词蛋白质分词器。</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>压缩、词表大小，以及随任务而变的迁移</h2>
  <p>
    在对齐的训练和微调下，序列压缩和下游迁移一起动，并且随任务和词表大小走不同的方向。没有一种分词器在每一个下游应用上都领先。
  </p>
  <p>
    关键在于，只说「我们用了子词」而不写词表大小，是不完整的。50 个词的词表只在 33 个词的基础字母表上多了很少几次合并，序列仍然比较长，接近残基级切分。放到 3,200 个词，许多常见的多残基片段被合并，序列明显变短，模型的预测单位也远远超出单个氨基酸。在这一扫里把微调配方严格锁住，那些表现变化反映的就是分词本身，而不是超参数漂了。
  </p>
</section>

<section class="project-section">
  <h2>快速开始</h2>
  <p>
    每个检查点都绑着自己的词表和切分边界。加载模型时必须带上匹配的分词器。例如 <code>AI4Protein/deep_bpe_3200</code> 配它的 3,200 词表分词器：
  </p>
  <div class="project-cite">
<pre><code>from transformers import AutoTokenizer, AutoModelForMaskedLM

tokenizer = AutoTokenizer.from_pretrained("AI4Protein/deep_bpe_3200")
model = AutoModelForMaskedLM.from_pretrained("AI4Protein/deep_bpe_3200")

sequence = "MSLGAKPFGEKKFIEIKGRRM"
print(tokenizer.tokenize(sequence))
# ['M', 'SLG', 'AK', 'PF', 'GE', 'KK', 'FI', 'EI', 'KG', 'RR', 'M']</code></pre>
  </div>
</section>

<section class="project-section">
  <h2>按任务选择词的分辨率</h2>
  <p>
    在蛋白质预训练里，一个词的定义不必在所有问题上都固定。以后的模型可以把分词粒度当成随任务对齐的设计选择：长上下文必须压缩时，用更强的子词合并；下游决定落在单残基分辨率时，保留更细的词表。PETA 提供的就是直接权衡这个取舍的受控参照。
  </p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>如果使用 PETA，请引用：</p>
  <div class="project-cite">
<pre><code>@article{tan2024peta,
  title={PETA: evaluating the impact of protein transfer learning with sub-word tokenization on downstream applications},
  author={Tan, Yang and Li, Mingchen and Zhou, Ziyi and Tan, Pan and Yu, Huiqun and Fan, Guisheng and Hong, Liang},
  journal={Journal of Cheminformatics},
  volume={16},
  number={1},
  pages={92},
  year={2024},
  publisher={Springer},
  doi={10.1186/s13321-024-00884-3}
}</code></pre>
  </div>
</section>
