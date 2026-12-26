---
permalink: /zh/blogs/venusrem-harness/
redirect_from:
- /zh/projects/venusrem-harness/
- /zh/project/venusrem-harness/
- /zh/pub/venusrem-harness/
title: "A General Harness for Protein Foundation Model Fitness Prediction"
layout: benchmark-zh
project: venusrem-harness
section: overview
lang: zh-CN
alt_url: /blogs/venusrem-harness/
style_version: 24
data_version: 14
app_version: 22
description: 一套不依赖具体模型的进化与结构校正。在约 310 万个突变上，71 种蛋白质模型设置全部提高。
seo_title: "VenusREM-Harness：蛋白质基础模型零样本适应度预测 | 谭扬"
seo_description: "VenusREM-Harness 是面向蛋白质基础模型的零样本适应度预测通用框架。VenusREM2 在 ProteinGym 达到 0.556，并发布病毒突变数据集 VenusViroHub。"
keywords:
  - VenusREM-Harness
  - VenusREM2
  - VenusViroHub
  - VenusMutHub
  - ProteinGym
  - 蛋白质适应度
  - 零样本适应度预测
  - 蛋白质基础模型
  - protein fitness
  - zero-shot fitness
  - protein foundation model
---

<a class="skip-link" href="#gains">跳至校正效果</a>
<noscript><link rel="stylesheet" href="/assets/css/benchmark-static.css"></noscript>
<header class="topbar">
  <a class="brand" href="#top" aria-label="VenusREM-Harness 首页">
    <span class="brand-copy"><span class="brand-name">VenusREM</span><span class="brand-tag">Harness</span></span>
  </a>
  <nav aria-label="文章目录">
    <a href="#gains">校正效果</a>
    <a href="#leaderboard">排行榜</a>
    <a href="#results">结果解读</a>
    <a href="#virohub">VenusViroHub</a>
    <a href="#method">方法</a>
    <a href="#cite">引用</a>
  </nav>
  <div class="toplinks">
    <a href="https://arxiv.org/pdf/2609.34654" target="_blank" rel="noopener">论文 ↗</a>
    <a href="https://github.com/ai4protein/VenusREM-Harness" target="_blank" rel="noopener">代码 ↗</a>
    <a href="https://proteingym.org/benchmarks" target="_blank" rel="noopener">ProteinGym ↗</a>
    <a class="language" href="/blogs/venusrem-harness/" hreflang="en" lang="en">EN</a>
  </div>
</header>

<main>
  <article class="research-post page">
      <header class="post-header">
        <p class="post-date">零样本蛋白质适应度预测</p>
        <div class="post-title-row">
          <h1 lang="en">A General Harness for Protein Foundation Model Fitness Prediction</h1>
          <a class="post-paper-link" href="https://arxiv.org/pdf/2609.34654" target="_blank" rel="noopener">论文全文 →</a>
        </div>
        <p class="post-byline"><a href="/zh/" target="_blank" rel="noopener">Yang Tan</a><sup>1,2*</sup>, Qijia Tian<sup>1*</sup>, Bingxin Zhou<sup>1*†</sup>, Gangyu Sun<sup>1</sup>, Bozitao Zhong<sup>1</sup>, Mingchen Li<sup>1</sup>, Yuanxi Yu<sup>1</sup>, Nanqing Dong<sup>2,3†</sup>, Liang Hong<sup>1,3†</sup></p>
        <p class="post-affiliations">
          <sup>1</sup>上海交通大学
          <span aria-hidden="true">·</span>
          <sup>2</sup>上海创智学院
          <span aria-hidden="true">·</span>
          <sup>3</sup>上海人工智能实验室
        </p>
        <p class="post-affiliations-note">* 共同第一作者　† 通讯作者</p>
      </header>

      <section class="post-lede">
        <p>一个蛋白质模型已经训练完了，权重也冻结了。只看它交出来的分数，我们还能把突变的排序做得更准吗？</p>
        <p>大语言模型周围常有一套辅助它完成任务的程序，通常叫作 harness。我们借用了这个思路。VenusREM-Harness 保留原模型，在它打完分之后，再检查家族信息、模型偏好和结构证据。</p>
        <p>这次我们做了三件事。</p>
        <ul class="contrib-list">
          <li><strong>VenusREM-Harness。</strong>在 ProteinGym、VenusMutHub 和 VenusViroHub 上，我们比较了 71 种模型配置，覆盖 1,211 组实验、约 310 万个实测变体。校正后，71 种配置的 Spearman 秩相关系数都提高了，平均提高 0.073。</li>
          <li><strong>VenusViroHub。</strong>我们整理了一个独立的病毒蛋白评测集。89 组实验覆盖 18 类病毒、52 条野生型序列和 7 类表型，共有 616,690 条单点替换记录。</li>
          <li><strong>VenusREM2。</strong>我们给六个 ProSST 模型加上同一套校正，再合并它们的预测。ProteinGym 平均 Spearman 达到 0.556，比上一版 VenusREM 高 0.038。模型推理完成后，数组运算也让比对统计和突变打分这两步分别比原来的循环快了 62.3 倍和 20.7 倍。</li>
        </ul>
      </section>

    <div class="stat-row">
      <article><b>0.556</b><span>ProteinGym 平均 Spearman</span></article>
      <article><b>71 / 71</b><span>得分提高的模型配置</span></article>
      <article><b>1,211</b><span>三个评测集的实验总数</span></article>
      <article><b>310 万</b><span>实测变体</span></article>
    </div>

    <section class="post-section board-block" id="gains">
      <div class="post-heading">
        <h2>校正效果</h2>
      </div>
      <p class="board-intro">每个点代表一种模型配置。横轴是原始分数，纵轴是校正后的分数。点落在对角线上方，说明校正后得分提高了。</p>

      <div class="controls" aria-label="校正效果筛选">
        <div class="control-row">
          <div class="control">
            <label>数据集</label>
            <div class="seg" id="datasetSeg"></div>
          </div>
          <div class="control" id="categoryControl">
            <label>类别</label>
            <div class="seg" id="categorySeg"></div>
          </div>
        </div>
        <div class="control-row">
          <div class="control">
            <label>模型类型</label>
            <div class="type-filters" id="typeFilters"></div>
          </div>
          <div class="control">
            <label>指标</label>
            <div class="seg" id="metricSeg"></div>
          </div>
        </div>
      </div>

      <p class="result-meta" id="caption">ProteinGym · 217 组实验 · 总体 · 71 种模型配置</p>

      <figure class="figure-card" aria-label="校正前后得分散点图">
        <h3 id="figureTitle">主要指标</h3>
        <div class="figure-chart" id="figureChart"></div>
        <p class="figure-note" id="figureNote"></p>
      </figure>
    </section>

    <section class="post-section board-block" id="leaderboard">
      <div class="post-heading">
        <h2>排行榜</h2>
      </div>
      <p class="board-intro">这里列出各个类别的得分。ProteinGym 展示已发表模型与 VenusREM2 的比较。另两个榜单把各模型未经校正的分数和 VenusREM2 放在一起。</p>
      <div class="controls" aria-label="排行榜筛选">
        <div class="control-row">
          <div class="control">
            <label>数据集</label>
            <div class="seg" id="datasetSegBoard"></div>
          </div>
        </div>
      </div>
      <noscript><p>下表展示 ProteinGym 排行榜的第一页。启用 JavaScript 后可以翻页和切换数据集。</p></noscript>
      <p class="result-meta" id="tableCaption">ProteinGym · 24 个模型 · 各类别得分，星号标出 VenusREM2</p>
      <div class="tablewrap">
        <!-- Default rows generated by scripts/prerender-boards.cjs -->
        <table id="board">
          <caption class="sr-only">各类别模型排名</caption>
          <thead>
            <tr><th class="col-rank" scope="col">#</th><th class="col-model" scope="col">模型</th><th class="col-mean" scope="col">总体</th><th class="col-num" scope="col">活性</th><th class="col-num" scope="col">结合</th><th class="col-num" scope="col">表达</th><th class="col-num" scope="col">生物体适应度</th><th class="col-num" scope="col">稳定性</th><th class="col-num" scope="col">人类</th><th class="col-num" scope="col">其他真核</th><th class="col-num" scope="col">原核</th><th class="col-num" scope="col">病毒</th><th class="col-num" scope="col">浅比对</th><th class="col-num" scope="col">中等深度</th><th class="col-num" scope="col">深比对</th><th class="col-num" scope="col">单突变</th><th class="col-num" scope="col">双突变</th><th class="col-num" scope="col">三突变</th><th class="col-num" scope="col">四突变</th><th class="col-num" scope="col">五处及以上</th></tr>
          </thead>
          <tbody>
            <tr class="is-ours"><td class="col-rank">1</td><td class="col-model model-cell" style="--dot:#2878b5"><i></i>VenusREM2 ★<small>序列、结构与进化</small></td><td class="col-mean best">0.556</td><td class="col-num best">0.541</td><td class="col-num best">0.495</td><td class="col-num best">0.557</td><td class="col-num best">0.494</td><td class="col-num best">0.691</td><td class="col-num best">0.562</td><td class="col-num best">0.615</td><td class="col-num best">0.601</td><td class="col-num best">0.540</td><td class="col-num best">0.553</td><td class="col-num best">0.557</td><td class="col-num best">0.623</td><td class="col-num best">0.576</td><td class="col-num best">0.473</td><td class="col-num best">0.468</td><td class="col-num best">0.424</td><td class="col-num best">0.473</td></tr>
            <tr><td class="col-rank">2</td><td class="col-model model-cell" style="--dot:#2878b5"><i></i>AIDO Protein-RAG (16B)<small>结构与进化</small></td><td class="col-mean">0.518</td><td class="col-num">0.517</td><td class="col-num">0.426</td><td class="col-num">0.522</td><td class="col-num">0.491</td><td class="col-num">0.635</td><td class="col-num">0.531</td><td class="col-num">0.587</td><td class="col-num">0.558</td><td class="col-num">0.522</td><td class="col-num">0.498</td><td class="col-num">0.534</td><td class="col-num">0.585</td><td class="col-num">0.527</td><td class="col-num">0.414</td><td class="col-num">0.419</td><td class="col-num">0.394</td><td class="col-num">0.414</td></tr>
            <tr><td class="col-rank">3</td><td class="col-model model-cell" style="--dot:#2878b5"><i></i>VenusREM<small>序列、结构与进化</small></td><td class="col-mean">0.518</td><td class="col-num">0.495</td><td class="col-num">0.454</td><td class="col-num">0.533</td><td class="col-num">0.459</td><td class="col-num">0.650</td><td class="col-num">0.529</td><td class="col-num">0.582</td><td class="col-num">0.549</td><td class="col-num">0.492</td><td class="col-num">0.495</td><td class="col-num">0.524</td><td class="col-num">0.577</td><td class="col-num">0.534</td><td class="col-num">0.397</td><td class="col-num">0.355</td><td class="col-num">0.322</td><td class="col-num">0.368</td></tr>
            <tr><td class="col-rank">4</td><td class="col-model model-cell" style="--dot:#2878b5"><i></i>ProSST (K=2048)<small>序列与结构</small></td><td class="col-mean">0.507</td><td class="col-num">0.476</td><td class="col-num">0.445</td><td class="col-num">0.530</td><td class="col-num">0.431</td><td class="col-num">0.653</td><td class="col-num">0.516</td><td class="col-num">0.573</td><td class="col-num">0.549</td><td class="col-num">0.454</td><td class="col-num">0.465</td><td class="col-num">0.507</td><td class="col-num">0.580</td><td class="col-num">0.521</td><td class="col-num">0.394</td><td class="col-num">0.317</td><td class="col-num">0.277</td><td class="col-num">0.332</td></tr>
            <tr><td class="col-rank">5</td><td class="col-model model-cell" style="--dot:#2878b5"><i></i>S3F-MSA<small>结构与进化</small></td><td class="col-mean">0.496</td><td class="col-num">0.502</td><td class="col-num">0.440</td><td class="col-num">0.479</td><td class="col-num">0.477</td><td class="col-num">0.581</td><td class="col-num">0.502</td><td class="col-num">0.558</td><td class="col-num">0.521</td><td class="col-num">0.502</td><td class="col-num">0.469</td><td class="col-num">0.509</td><td class="col-num">0.547</td><td class="col-num">0.499</td><td class="col-num">0.333</td><td class="col-num">0.378</td><td class="col-num">0.346</td><td class="col-num">0.383</td></tr>
            <tr><td class="col-rank">6</td><td class="col-model model-cell" style="--dot:#4e7492"><i></i>Protriever<small>进化</small></td><td class="col-mean">0.479</td><td class="col-num">0.487</td><td class="col-num">0.396</td><td class="col-num">0.496</td><td class="col-num">0.479</td><td class="col-num">0.537</td><td class="col-num">0.480</td><td class="col-num">0.542</td><td class="col-num">0.492</td><td class="col-num">0.516</td><td class="col-num">0.464</td><td class="col-num">0.498</td><td class="col-num">0.512</td><td class="col-num">0.473</td><td class="col-num">0.320</td><td class="col-num">0.427</td><td class="col-num">0.387</td><td class="col-num">0.427</td></tr>
            <tr><td class="col-rank">7</td><td class="col-model model-cell" style="--dot:#2878b5"><i></i>ESCOTT<small>结构与进化</small></td><td class="col-mean">0.476</td><td class="col-num">0.499</td><td class="col-num">0.389</td><td class="col-num">0.468</td><td class="col-num">0.466</td><td class="col-num">0.557</td><td class="col-num">0.486</td><td class="col-num">0.537</td><td class="col-num">0.500</td><td class="col-num">0.502</td><td class="col-num">0.462</td><td class="col-num">0.496</td><td class="col-num">0.524</td><td class="col-num">0.476</td><td class="col-num">0.314</td><td class="col-num">0.377</td><td class="col-num">0.385</td><td class="col-num">0.434</td></tr>
            <tr><td class="col-rank">8</td><td class="col-model model-cell" style="--dot:#4e7492"><i></i>PoET (200M)<small>进化</small></td><td class="col-mean">0.470</td><td class="col-num">0.494</td><td class="col-num">0.396</td><td class="col-num">0.466</td><td class="col-num">0.475</td><td class="col-num">0.519</td><td class="col-num">0.482</td><td class="col-num">0.541</td><td class="col-num">0.464</td><td class="col-num">0.491</td><td class="col-num">0.478</td><td class="col-num">0.478</td><td class="col-num">0.510</td><td class="col-num">0.466</td><td class="col-num">0.299</td><td class="col-num">0.419</td><td class="col-num">0.395</td><td class="col-num">0.418</td></tr>
            <tr><td class="col-rank">9</td><td class="col-model model-cell" style="--dot:#2878b5"><i></i>ESM3 open (1.4B)<small>序列与结构</small></td><td class="col-mean">0.466</td><td class="col-num">0.430</td><td class="col-num">0.400</td><td class="col-num">0.470</td><td class="col-num">0.389</td><td class="col-num">0.641</td><td class="col-num">0.480</td><td class="col-num">0.548</td><td class="col-num">0.530</td><td class="col-num">0.406</td><td class="col-num">0.397</td><td class="col-num">0.466</td><td class="col-num">0.575</td><td class="col-num">0.487</td><td class="col-num">0.337</td><td class="col-num">0.307</td><td class="col-num">0.285</td><td class="col-num">0.363</td></tr>
            <tr><td class="col-rank">10</td><td class="col-model model-cell" style="--dot:#2878b5"><i></i>RSALOR<small>结构与进化</small></td><td class="col-mean">0.465</td><td class="col-num">0.479</td><td class="col-num">0.416</td><td class="col-num">0.427</td><td class="col-num">0.426</td><td class="col-num">0.575</td><td class="col-num">0.473</td><td class="col-num">0.530</td><td class="col-num">0.496</td><td class="col-num">0.477</td><td class="col-num">0.467</td><td class="col-num">0.468</td><td class="col-num">0.529</td><td class="col-num">0.474</td><td class="col-num">0.292</td><td class="col-num">0.369</td><td class="col-num">0.392</td><td class="col-num">0.453</td></tr>
          </tbody>
        </table>
      </div>
      <nav class="pager" id="pager" aria-label="排行榜分页" hidden></nav>
    </section>

      <section class="post-section" id="results">
        <h2>三个评测集里，谁排在前面？</h2>
        <p>在 <a href="https://proteingym.org/" target="_blank" rel="noopener">ProteinGym</a> 上，VenusREM2 在五类功能任务以及按物种、比对深度、突变数量划分的各组中都排在第一。要单独看校正带来的变化，可以固定这六个 ProSST 模型。只做集成时是 0.524，加上校正后是 0.556。</p>
        <p>换到 <a href="https://doi.org/10.1016/j.apsb.2025.03.028" target="_blank" rel="noopener">VenusMutHub</a>，校正后领先的是逆折叠模型，ProteinMPNN v_48_020 按实验取平均的 Spearman 为 0.271。<a href="#virohub">VenusViroHub</a> 则采用分层平均，最高分为 0.320。单看免疫逃逸这一类，各模型的相关性都接近零。</p>
      </section>

    <div class="task-flow">
      <article>
        <span>01</span>
        <h3><a href="https://proteingym.org/" target="_blank" rel="noopener">ProteinGym</a></h3>
        <p>217 组替换实验，按平均 Spearman 排名。VenusREM2 得分为 0.556。</p>
        <p class="card-links">
          <a href="https://proceedings.neurips.cc/paper_files/paper/2023/hash/cac723e5ff29f65e3fcbb0739ae91bee-Abstract-Datasets_and_Benchmarks.html" target="_blank" rel="noopener">论文 ↗</a>
          <a href="https://proteingym.org/" target="_blank" rel="noopener">官网 ↗</a>
        </p>
      </article>
      <article>
        <span>02</span>
        <h3><a href="https://doi.org/10.1016/j.apsb.2025.03.028" target="_blank" rel="noopener">VenusMutHub</a></h3>
        <p>905 组实验，涵盖稳定性、活性、蛋白质相互作用、选择性和药物结合。各实验等权平均。</p>
        <p class="card-links">
          <a href="https://doi.org/10.1016/j.apsb.2025.03.028" target="_blank" rel="noopener">论文 ↗</a>
        </p>
      </article>
      <article>
        <span>03</span>
        <h3><a href="#virohub">VenusViroHub</a></h3>
        <p>89 组病毒蛋白实验，共 616,690 条替换记录。与 ProteinGym 不重叠，按蛋白质和表型分层统计。</p>
        <p class="card-links">
          <a href="#virohub">数据说明</a>
        </p>
      </article>
    </div>

      <section class="post-section" id="virohub">
        <h2>VenusViroHub</h2>
        <p>ProteinGym 收录了大量深度突变扫描数据，VenusMutHub 则包含许多规模较小的生化实验。我们为这篇论文另行整理了 VenusViroHub。它只收录病毒蛋白的公开测量结果，与前两个评测集没有重复的实验记录。</p>
        <p>不同研究对同一指标的记法可能不同，原始数据里还可能有重复条目或无法对应到实验序列的记录。论文统一了数值方向，剔除了缺失或不一致的条目。野生型对照保留在数据文件中，计算评测指标时不计入。</p>

        <div class="stat-row">
          <article><b>89</b><span>病毒蛋白实验</span></article>
          <article><b>52</b><span>野生型序列</span></article>
          <article><b>18</b><span>病毒类型</span></article>
          <article><b>616,690</b><span>单点替换记录</span></article>
        </div>

        <h3>数据来源与覆盖范围</h3>
        <p>这些实验来自公开数据库、论文和作者发布的资料。表中的实验数与蛋白质数并不相等。同一蛋白质可能出现在不同研究中，也可能有几种不同的表型测量。</p>
        <p>18 类病毒在数据集里占的分量相差很大。以 SARS-CoV-2 为例，它占了 89 组实验中的 38 组。质控后共有 642,737 条记录，其中 616,690 条为单点替换，另有 26,047 条野生型对照。</p>

        <h3>各类表型有多少数据？</h3>
        <p>表里有两种数量值得分开看。免疫逃逸有 21 组实验，细胞进入有 18 组。若按替换记录数来算，反而是后者更多。</p>
        <div class="tablewrap plain-table">
          <table>
            <caption class="sr-only">质控后的 VenusViroHub 表型分布</caption>
            <thead>
              <tr>
                <th>表型</th>
                <th class="num">实验数</th>
                <th class="num">替换记录数</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>免疫逃逸</td><td class="num">21</td><td class="num">148,468</td></tr>
              <tr><td>细胞进入</td><td class="num">18</td><td class="num">189,048</td></tr>
              <tr><td>结合</td><td class="num">17</td><td class="num">90,245</td></tr>
              <tr><td>表达</td><td class="num">15</td><td class="num">58,120</td></tr>
              <tr><td>适应度</td><td class="num">15</td><td class="num">114,287</td></tr>
              <tr><td>稳定性</td><td class="num">2</td><td class="num">11,187</td></tr>
              <tr><td>活性</td><td class="num">1</td><td class="num">5,335</td></tr>
              <tr><td>合计</td><td class="num">89</td><td class="num">616,690</td></tr>
            </tbody>
          </table>
        </div>

        <h3>怎样计算总分？</h3>
        <p>如果直接对所有实验取平均，研究次数最多的蛋白质就会占很大权重。因此我们先在同一蛋白质、同一表型内对各组实验的 Spearman 取平均，再在各表型内对蛋白质取平均，最后对七类表型取平均。总分会掩盖某些难题，比如免疫逃逸这一类，所有模型的相关性都接近零。</p>
        <p>论文、数据说明和评测代码见 <a href="https://arxiv.org/abs/2609.34654" target="_blank" rel="noopener">arXiv ↗</a>、<a href="https://github.com/ai4protein/VenusREM-Harness" target="_blank" rel="noopener">GitHub ↗</a> 和 <a href="https://huggingface.co/datasets/AI4Protein/VenusREM-Harness" target="_blank" rel="noopener">Hugging Face ↗</a>。</p>
      </section>

      <section class="post-section" id="method">
        <h2>方法</h2>
        <p>模型给出的高分里，多少来自这个位置的特性，多少来自模型对某种氨基酸一贯的偏爱？VenusREM-Harness 把这个问题拆成三部分。整个过程保留原模型的参数。</p>

        <div class="task-flow method-flow">
          <article>
            <span>01</span>
            <h3>家族信息占多大权重？</h3>
            <p>同时考虑模型的预测和多序列比对（MSA）提供的家族信息。两者各占多大分量，随模型和蛋白质而变化。</p>
          </article>
          <article>
            <span>02</span>
            <h3>校正共同偏好</h3>
            <p>有些氨基酸在很多位置都得到高分。校正的强弱取决于这种共同偏好在各个位置出现得有多一致。</p>
          </article>
          <article>
            <span>03</span>
            <h3>结构信息的权重</h3>
            <p>结构信息会影响我们对分数大小的信任程度。校正可以减小分数的绝对值，保留其原来的正负方向。</p>
          </article>
        </div>

        <h3>模型分数与家族信息</h3>
        <p>71 种配置的输出方式各不相同。掩码语言模型、序列与结构联合模型、自回归模型和逆折叠模型都保留了原来的打分方式，方便我们直接比较同一模型校正前后的差异。</p>
        <p>家族信息来自同源序列的多序列比对。当可用的比对信息缺失时，这一项的权重为零，另外两项校正仍然可以独立评估。</p>

        <h3>家族信息占多大权重？</h3>
        <p>旧版 VenusREM 使用统一的混合权重。但同一个模型面对不同的蛋白质，预测的不确定性会变化，它和家族统计之间的分歧也会变化。Harness 用这两项证据决定模型分数与家族信息各占多少分量，同时考虑两种分数的量纲差异。</p>

        <h3>有多大把握把偏好归因于背景？</h3>
        <p>一个容易忽略的问题是，模型可能在整条蛋白质上都偏爱同一批氨基酸。这样的偏好可能来自训练语料。我们用整条蛋白质上的平均偏好作参照，衡量各位置与它的一致程度。这个校正只影响原模型的贡献，保留家族比对提供的信息。</p>

        <h3>结构证据与变体得分</h3>
        <p>暴露在溶剂中的位置和埋在内部的位置，对替换的敏感程度可能不同。预测得到的结构还存在局部置信度差异。论文把这两类信息纳入评估，并区分实验结构与预测结构。多个替换共同出现时，模型沿用各项分数相加的假设，因此没有直接刻画替换之间的相互作用。</p>

        <h3>VenusREM2</h3>
        <p>VenusREM2 汇总了六个 <a href="/zh/blogs/prosst/">ProSST</a> 模型，结构词表大小分别为 20、128、512、1024、2048 和 4096。六个模型共享比对和结构信息，各自保留独立的校正权重。对照同一组模型，ProteinGym 平均 Spearman 从 0.524 上升到 0.556。</p>
      </section>

      <div class="post-citation" id="cite">
        <p>
          <strong>引用</strong>
          Yang Tan, Qijia Tian, Bingxin Zhou, Gangyu Sun, Bozitao Zhong, Mingchen Li, Yuanxi Yu, Nanqing Dong, and Liang Hong.
          A General Harness for Protein Foundation Model Fitness Prediction.
          2026.
          <a href="https://arxiv.org/abs/2609.34654">https://arxiv.org/abs/2609.34654</a>
        </p>
        {% raw %}<pre class="bibtex">@misc{tan2026venusremharness,
  title         = {A General Harness for Protein Foundation Model Fitness Prediction},
  author        = {Yang Tan and Qijia Tian and Bingxin Zhou and Gangyu Sun and Bozitao Zhong and Mingchen Li and Yuanxi Yu and Nanqing Dong and Liang Hong},
  year          = {2026},
  eprint        = {2609.34654},
  archivePrefix = {arXiv},
  primaryClass  = {q-bio.QM},
  url           = {https://arxiv.org/abs/2609.34654}
}</pre>{% endraw %}
      </div>
      <footer class="post-footer">
        <p class="post-footer-links">
          <a href="/zh/blogs/">← 全部博客</a><span>·</span>
          <a href="#gains">校正效果</a><span>·</span>
          <a href="#leaderboard">排行榜</a><span>·</span>
          <a href="#virohub">VenusViroHub</a><span>·</span>
          <a href="https://arxiv.org/abs/2609.34654">论文</a><span>·</span>
          <a href="https://arxiv.org/pdf/2609.34654">PDF</a><span>·</span>
          <a href="https://github.com/ai4protein/VenusREM-Harness">代码</a><span>·</span>
          <a href="https://proteingym.org/benchmarks">ProteinGym</a>
        </p>
      </footer>
  </article>
</main>
