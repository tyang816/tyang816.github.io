---
permalink: /zh/blogs/venusx/
title: "VenusX: Unlocking Fine-Grained Functional Understanding of Proteins"
layout: benchmark-zh
project: venusx
section: overview
lang: zh-CN
alt_url: /blogs/venusx/
style_version: 8
data_version: 3
app_version: 4
description: VenusX 在残基、片段和配对三个尺度上评测蛋白质功能，并把混家族识别和跨家族泛化明确拆开。
seo_title: "VenusX：蛋白质细粒度功能理解基准与 ICLR 2026 榜单 | 谭扬"
seo_description: "VenusX 是 ICLR 2026 蛋白质细粒度功能理解基准，覆盖残基、片段和配对任务，并区分混家族识别与跨家族泛化。"
keywords:
  - VenusX
  - 蛋白质功能预测
  - 细粒度蛋白功能
  - 蛋白质基准
  - 残基注释
  - 片段分类
  - ICLR 2026
  - protein function prediction
  - protein benchmark
redirect_from:
- /zh/projects/venusx/
- /zh/pub/venusx/
- /zh/project/venusx/
---

<a class="skip-link" href="#leaderboard">跳到排行榜</a>
<noscript><link rel="stylesheet" href="/assets/css/benchmark-static.css"></noscript>
<header class="topbar">
  <a class="brand" href="#top" aria-label="VenusX 首页">
    <span class="brand-copy"><span class="brand-name">Venus</span><span class="brand-tag">X</span></span>
  </a>
  <nav aria-label="文章目录">
    <a href="#about">概览</a>
    <a href="#tasks">任务</a>
    <a href="#leaderboard">排行榜</a>
    <a href="#cite">引用</a>
  </nav>
  <div class="toplinks">
    <a href="https://proceedings.iclr.cc/paper_files/paper/2026/file/49c1879ae366644ce2c17fb39ddea982-Paper-Conference.pdf" target="_blank" rel="noopener">论文 ↗</a>
    <a href="https://github.com/ai4protein/VenusX" target="_blank" rel="noopener">代码 ↗</a>
    <a href="https://huggingface.co/collections/AI4Protein/venusx-dataset" target="_blank" rel="noopener">数据 ↗</a>
    <a class="language" href="/blogs/venusx/" hreflang="en" lang="en">EN</a>
  </div>
</header>

<main id="about">
  <article class="research-post page">
      <header class="post-header">
        <p class="post-date">ICLR 2026</p>
        <div class="post-title-row">
          <h1 lang="en">VenusX: Unlocking Fine-Grained Functional Understanding of Proteins</h1>
          <a class="post-paper-link" href="https://proceedings.iclr.cc/paper_files/paper/2026/file/49c1879ae366644ce2c17fb39ddea982-Paper-Conference.pdf" target="_blank" rel="noopener">论文全文 →</a>
        </div>
        <p class="post-byline"><a href="/zh/" target="_blank" rel="noopener">Yang Tan</a><sup>1,2,4*</sup>, Wenrui Gou<sup>3*</sup>, Bozitao Zhong<sup>1</sup>, Huiqun Yu<sup>3</sup>, Liang Hong<sup>1,4†</sup>, Bingxin Zhou<sup>1†</sup></p>
        <p class="post-affiliations">
          <sup>1</sup>上海交通大学
          <span aria-hidden="true">·</span>
          <sup>2</sup>上海创智学院
          <span aria-hidden="true">·</span>
          <sup>3</sup>华东理工大学
          <span aria-hidden="true">·</span>
          <sup>4</sup>上海晓鹜科技有限公司
        </p>
        <p class="post-affiliations-note">* 共同第一作者　† 通讯作者</p>
      </header>

      <section class="post-lede">
        <p>给一条蛋白质标上“这是一种酶”，和在序列里指出哪些残基参与催化，是两道不同的题。我们做 VenusX，想知道模型能把功能定位得多细，以及它遇到从没见过的蛋白质家族时，还能不能找对位置。</p>
        <p>我们从 InterPro、BioLiP 和 SAbDab 整理了超过 87.8 万个样本，覆盖三类任务、六类功能注释。评测把训练时见过的家族和完全没见过的家族分开，也比较了 50%、70% 和 90% 等不同序列一致性阈值下的结果。</p>
      </section>

      <section class="post-section" id="tasks">
        <h2>从三个尺度看蛋白质功能</h2>
        <p>同一个功能问题，问到残基、连续片段和一对蛋白质时，答案的形式都不同。看下面的排行榜之前，先确定自己想看的是哪种能力。</p>
      </section>

    <div class="task-flow">
      <article>
        <span>01</span>
        <h3>残基</h3>
        <p>沿着序列逐个判断哪些残基属于目标功能。阳性通常很少，因此主要看精确率–召回率曲线下面积（AUPR），同时报告精确率、召回率、阳性类 F1 和宏平均 F1。</p>
      </article>
      <article>
        <span>02</span>
        <h3>片段</h3>
        <p>给定一段连续的功能片段，预测它属于哪个 InterPro 家族。主要看准确率和宏平均 F1，也报告精确率、召回率与 MCC。</p>
      </article>
      <article>
        <span>03</span>
        <h3>配对</h3>
        <p>比较一对片段或蛋白质是否来自同一家族。直接用已有的模型表示或比对分数排序，不额外训练。片段用 F50，整条蛋白质用 P50，指标为 AUC（%）。</p>
      </article>
    </div>
    <div class="stat-row">
      <article><b>87.8 万+</b><span>整理后的样本</span></article>
      <article><b>56</b><span>数据集</span></article>
      <article><b>7</b><span>评测目标</span></article>
      <article><b>18</b><span>基线方法</span></article>
    </div>

    <section class="post-section board-block" id="leaderboard">
      <div class="post-heading">
        <h2>排行榜</h2>
      </div>
      <p class="board-intro">选中残基任务，打开单项结果，再选 Act（活性位点）。切换混合家族和跨家族划分，最佳 AUPR 从 0.873 降至 0.185。汇总视图对当前划分下各目标的主要指标取平均。单项视图列出该目标的全部指标，每列最好的数值会高亮。数据来自 ICLR 2026 论文。</p>

      <div class="controls" aria-label="排行榜筛选">
        <div class="control">
          <label>任务</label>
          <div class="seg" id="taskSeg"></div>
        </div>
        <div class="control">
          <label>数据划分</label>
          <div class="seg" id="splitSeg"></div>
        </div>
        <div class="control">
          <label>视图</label>
          <div class="seg" id="viewSeg"></div>
        </div>
        <div class="control" id="targetControl" hidden>
          <label>评测目标</label>
          <div class="seg" id="targetSeg"></div>
        </div>
        <div class="control">
          <label for="metric">指标</label>
          <select id="metric"></select>
        </div>
        <div class="control">
          <label>模型类型</label>
          <div class="type-filters" id="typeFilters"></div>
        </div>
      </div>

      <p class="result-meta" id="caption">残基层面 · 跨家族 · 5 个目标 · 8 个模型</p>

      <figure class="figure-card" aria-label="模型得分对比">
        <h3 id="figureTitle">主要指标</h3>
        <div class="figure-chart" id="figureChart"></div>
        <p class="figure-note" id="figureNote"></p>
      </figure>

      <div class="tablewrap">
        <!-- Default rows generated by scripts/prerender-boards.cjs -->
        <table id="board">
          <caption class="sr-only">VenusX 评测结果</caption>
          <thead>
            <tr><th class="col-rank" scope="col">#</th><th class="col-model" scope="col">模型</th><th class="col-mean" scope="col" aria-sort="descending">平均<span class="sort-mark">↓</span></th><th class="col-num" scope="col">活性位点</th><th class="col-num" scope="col">结合（InterPro）</th><th class="col-num" scope="col">保守位点</th><th class="col-num" scope="col">基序</th><th class="col-num" scope="col">结构域</th><th class="col-ref" scope="col">来源</th></tr>
          </thead>
          <tbody>
            <tr><td class="col-rank">1</td><td class="col-model model-cell" style="--dot:#9b5d2e"><i></i>SaProt (AF_650M)<small>序列与结构</small></td><td class="col-mean best score-cell">0.329</td><td class="col-num best">0.185</td><td class="col-num">0.182</td><td class="col-num">0.274</td><td class="col-num">0.441</td><td class="col-num best">0.564</td><td class="col-ref"><a class="source-link" href="https://huggingface.co/westlake-repl/SaProt_650M_AF2" target="_blank" rel="noopener">↗</a></td></tr>
            <tr><td class="col-rank">2</td><td class="col-model model-cell" style="--dot:#9b5d2e"><i></i>SaProt (AF_35M)<small>序列与结构</small></td><td class="col-mean score-cell">0.310</td><td class="col-num">0.114</td><td class="col-num best">0.230</td><td class="col-num">0.272</td><td class="col-num">0.408</td><td class="col-num">0.525</td><td class="col-ref"><a class="source-link" href="https://huggingface.co/westlake-repl/SaProt_35M_AF2" target="_blank" rel="noopener">↗</a></td></tr>
            <tr><td class="col-rank">3</td><td class="col-model model-cell" style="--dot:#3d7a78"><i></i>ESM2 (t33)<small>纯序列</small></td><td class="col-mean score-cell">0.305</td><td class="col-num">0.143</td><td class="col-num">0.159</td><td class="col-num">0.262</td><td class="col-num best">0.456</td><td class="col-num">0.506</td><td class="col-ref"><a class="source-link" href="https://huggingface.co/facebook/esm2_t33_650M_UR50D" target="_blank" rel="noopener">↗</a></td></tr>
            <tr><td class="col-rank">4</td><td class="col-model model-cell" style="--dot:#3d7a78"><i></i>Ankh (Base)<small>纯序列</small></td><td class="col-mean score-cell">0.286</td><td class="col-num">0.166</td><td class="col-num">0.145</td><td class="col-num best">0.275</td><td class="col-num">0.394</td><td class="col-num">0.449</td><td class="col-ref"><a class="source-link" href="https://huggingface.co/ElnaggarLab/ankh-base" target="_blank" rel="noopener">↗</a></td></tr>
            <tr><td class="col-rank">5</td><td class="col-model model-cell" style="--dot:#3d7a78"><i></i>ESM2 (t30)<small>纯序列</small></td><td class="col-mean score-cell">0.283</td><td class="col-num">0.143</td><td class="col-num">0.133</td><td class="col-num">0.235</td><td class="col-num">0.433</td><td class="col-num">0.470</td><td class="col-ref"><a class="source-link" href="https://huggingface.co/facebook/esm2_t30_150M_UR50D" target="_blank" rel="noopener">↗</a></td></tr>
            <tr><td class="col-rank">6</td><td class="col-model model-cell" style="--dot:#3d7a78"><i></i>ProtBert<small>纯序列</small></td><td class="col-mean score-cell">0.268</td><td class="col-num">0.131</td><td class="col-num">0.112</td><td class="col-num">0.243</td><td class="col-num">0.348</td><td class="col-num">0.508</td><td class="col-ref"><a class="source-link" href="https://huggingface.co/Rostlab/prot_bert" target="_blank" rel="noopener">↗</a></td></tr>
            <tr><td class="col-rank">7</td><td class="col-model model-cell" style="--dot:#9b5d2e"><i></i>ProtSSN (k20_h512)<small>序列与结构</small></td><td class="col-mean score-cell">0.217</td><td class="col-num">0.156</td><td class="col-num">0.095</td><td class="col-num">0.227</td><td class="col-num">0.390</td><td class="col-num">—</td><td class="col-ref"><a class="source-link" href="https://huggingface.co/ai4protein/ProtSSN" target="_blank" rel="noopener">↗</a></td></tr>
            <tr><td class="col-rank">8</td><td class="col-model model-cell" style="--dot:#9c5b4d"><i></i>GVP-GNN<small>纯结构</small></td><td class="col-mean score-cell">0.208</td><td class="col-num">0.101</td><td class="col-num">0.040</td><td class="col-num">0.101</td><td class="col-num">0.329</td><td class="col-num">0.468</td><td class="col-ref"><a class="source-link" href="https://github.com/drorlab/gvp-pytorch" target="_blank" rel="noopener">↗</a></td></tr>
          </tbody>
        </table>
      </div>
    </section>

      <div class="post-citation" id="cite">
        <p>
          <strong>引用</strong>
          Yang Tan, Wenrui Gou, Bozitao Zhong, Huiqun Yu, Liang Hong, and Bingxin Zhou.
          VenusX: Unlocking Fine-Grained Functional Understanding of Proteins.
          In <em>The Fourteenth International Conference on Learning Representations</em>, 2026.
          <a href="https://openreview.net/forum?id=zcmL592XRG">https://openreview.net/forum?id=zcmL592XRG</a>
        </p>
        {% raw %}<pre class="bibtex">@inproceedings{tan2026venusx,
  title     = {{VenusX}: Unlocking Fine-Grained Functional Understanding of Proteins},
  author    = {Yang Tan and Wenrui Gou and Bozitao Zhong and Huiqun Yu and Liang Hong and Bingxin Zhou},
  booktitle = {The Fourteenth International Conference on Learning Representations},
  year      = {2026},
  url       = {https://openreview.net/forum?id=zcmL592XRG}
}</pre>{% endraw %}
      </div>
      <footer class="post-footer">
        <p class="post-footer-links">
          <a href="/zh/blogs/">← 全部博客</a><span>·</span>
          <a href="#leaderboard">排行榜</a><span>·</span>
          <a href="https://proceedings.iclr.cc/paper_files/paper/2026/hash/49c1879ae366644ce2c17fb39ddea982-Abstract-Conference.html">论文</a><span>·</span>
          <a href="https://openreview.net/forum?id=zcmL592XRG">OpenReview</a><span>·</span>
          <a href="https://github.com/ai4protein/VenusX">代码</a><span>·</span>
          <a href="https://huggingface.co/collections/AI4Protein/venusx-dataset">数据</a><span>·</span>
          <a href="https://proceedings.iclr.cc/paper_files/paper/2026/file/49c1879ae366644ce2c17fb39ddea982-Paper-Conference.pdf">PDF</a>
        </p>
      </footer>
  </article>
</main>
