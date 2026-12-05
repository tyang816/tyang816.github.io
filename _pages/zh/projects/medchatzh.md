---
permalink: /zh/blogs/medchatzh/
title: "把语言模型适配到中医问诊"
layout: default
project: medchatzh
section: overview
lang: zh-CN
alt_url: /blogs/medchatzh/
author_profile: true
description: 一句流畅的中文仍然接不住中医问诊实际怎么进行。MedChatZH 从百川-7B 继续预训练和指令微调，语料分成典籍、76.4 万条整理过的医疗对话和 200 万条混合对话三份不同的角色。
redirect_from:
- /zh/projects/medchatzh/
- /zh/pub/medchatzh/
- /zh/project/medchatzh/
---

<header class="project-hero">
  <p class="project-kicker">Computers in Biology and Medicine 2024 · 临床自然语言处理 · 中文医疗大模型</p>
  <h1>把语言模型适配到中医问诊</h1>
  <p class="project-lede">
    一句流畅的中文仍然接不住中医问诊实际怎么进行。MedChatZH 从百川-7B 继续预训练和指令微调，语料分成典籍、76.4 万条整理过的医疗对话和 200 万条混合对话三份不同的角色，用来对齐语气、领域用词，以及该把人转到临床的边界。
  </p>
  <p class="project-authors">
    Yang Tan, Zhixing Zhang, Mingchen Li, Fei Pan, Hao Duan, Zijie Huang, Hua Deng, Zhuohang Yu, Chen Yang, Guoyang Shen, Peng Qi, Chengyuan Yue, Yuxian Liu, Liang Hong, Huiqun Yu, Guisheng Fan, Yun Tang
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://doi.org/10.1016/j.compbiomed.2024.108290" target="_blank" rel="noopener noreferrer">论文</a>
    <a class="project-btn project-btn--ghost" href="https://www.researchgate.net/profile/Yang-Tan-33/publication/378954165_MedChatZH_A_tuning_LLM_for_traditional_Chinese_medicine_consultations/links/665fddc716dcf74fcec20c20/MedChatZH-A-tuning-LLM-for-traditional-Chinese-medicine-consultations.pdf" target="_blank" rel="noopener noreferrer">PDF</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/tyang816/MedChatZH" target="_blank" rel="noopener noreferrer">代码</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/tyang816/MedChatZH" target="_blank" rel="noopener noreferrer">模型</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/datasets/tyang816/MedChatZH" target="_blank" rel="noopener noreferrer">数据集</a>
  </div>
</header>

<p>
  通用的中文语言模型可以写得很顺，却仍然接不住中医问诊的结构：证候怎么命名，方剂在上下文里怎么被提到，以及回答什么时候该停下来、把人转到临床医生那里。流畅本身教不会问诊的分寸。
</p>
<p>
  MedChatZH 发表于 <em>Computers in Biology and Medicine</em>（2024）。它把百川-7B 适配到中文医疗和中医对话，并把领域知识和对话能力分开。它不把所有训练数据倒进一份不分彼此的语料，而是给典籍、干净的问诊轮次，以及更宽的混合对话各自派了角色，并以研究用途放出模型权重和数据。
</p>

<section class="project-section">
  <h2>三份数据各自的角色，以及开源工具</h2>
  <p>
    从大约 700 万条原始对话里筛过，再配上整理过的中医典籍，放出的训练混合让每一份语料负责一种能力。权重和数据集一起放在 Hugging Face 的 <a href="https://huggingface.co/tyang816/MedChatZH" target="_blank" rel="noopener noreferrer">tyang816/MedChatZH</a>，并附上可直接跑的本地交互和推理脚本：
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>组件</th>
          <th>规模 / 入口</th>
          <th>在 MedChatZH 里的作用</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>中医典籍</td>
          <td>整理过的传统医学文献</td>
          <td>让模型站在中医学说、术语和方剂名称上</td>
        </tr>
        <tr>
          <td>干净的医疗对话</td>
          <td>76.4 万条高质量医疗指令对话</td>
          <td>教面向患者的、收得住的问诊轮次和有结构的建议</td>
        </tr>
        <tr>
          <td>混合对话</td>
          <td>200 万条医疗与通用混合对话</td>
          <td>保住话题宽度，避免模型塌到一小撮方剂上</td>
        </tr>
        <tr>
          <td>本地流程</td>
          <td><code>scripts/dialog.sh</code>、<code>scripts/inference.sh</code>、<code>scripts/interface.sh</code></td>
          <td>从 <a href="https://github.com/tyang816/MedChatZH" target="_blank" rel="noopener noreferrer">tyang816/MedChatZH</a> 跑交互对话、批量推理和本地网页界面</td>
        </tr>
      </tbody>
    </table>
  </div>
  <figure class="project-figure">
    <img src="{{ '/images/papers/medchatzh.png' | relative_url }}" alt="MedChatZH 总览" loading="lazy">
    <figcaption>MedChatZH 总览。MedChatZH 用中医文献和大规模医疗指令数据适配百川-7B，用于中文临床对话。</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>问诊行为，以及一段样例对话</h2>
  <p>
    无论是简单的分诊问题，还是复杂的中医问诊，MedChatZH 都被塑造成把支持性建议和明确的临床升级放在一起。论文和 README 里更长的例子——脱发、脑萎缩、晚期肺癌的辅助方，以及痤疮伴便秘——会提到传统方剂，同时仍保持同一种「建议加上转诊边界」的结构。
  </p>
  <p>
    在一次日常的儿童腹痛提问里，模型对轻微症状建议观察、温水或淡盐水，以及清淡、易消化的食物；如果疼痛剧烈或持续，则建议及时就医：
  </p>
  <div class="project-cite">
<pre><code>User: 你好
MedChatZH: 你好，有什么我可以帮助你的吗？

User: 请问孩子肚子疼怎么办
MedChatZH: 如果孩子的疼痛不是很严重的话，您可以先观察一下他的症状。
如果他只是轻微的腹痛和腹泻，那么您可以给他喝些温水或者淡盐水来缓解不适感。
但是如果孩子的疼痛非常剧烈或持续时间较长，建议及时就医以确定病因并进行治疗。
同时，注意给孩子提供清淡易消化的食物，避免食用过于油腻、辛辣等刺激性食品。</code></pre>
  </div>
</section>

<section class="project-section">
  <h2>临床边界，以及可迁移的数据设计</h2>
  <p>
    典籍陈述的是学说，问诊回答的是一个具体的人，所以 MedChatZH 的输出必须严格当成问诊风格的草稿。这次发布以研究用途授权：生成的回答可能不准确，也可能没有拒绝不安全的提问；段落里出现的方剂名是生成文本，用不用、用多少，仍然严格是临床医生的决定。
  </p>
  <p>
    中医之外，MedChatZH 背后的数据拆分指出专业临床场景里领域适配的一种实用格局：把规范的领域文本、干净的任务对话，和一份宽的混合语料配在一起，紧凑的骨架可以接上专门的临床话语，而不至于收成又脆又重复的输出。
  </p>
</section>

<section class="project-section">
  <h2>引用</h2>
  <p>如果使用 MedChatZH，请引用：</p>
  <div class="project-cite">
<pre><code>@article{tan2024medchatzh,
  title={MedChatZH: A tuning LLM for traditional Chinese medicine consultations},
  author={Tan, Yang and Zhang, Zhixing and Li, Mingchen and Pan, Fei and Duan, Hao and Huang, Zijie and Deng, Hua and Yu, Zhuohang and Yang, Chen and Shen, Guoyang and Qi, Peng and Yue, Chengyuan and Liu, Yuxian and Hong, Liang and Yu, Huiqun and Fan, Guisheng and Tang, Yun},
  journal={Computers in Biology and Medicine},
  volume={172},
  pages={108290},
  year={2024},
  publisher={Elsevier},
  doi={10.1016/j.compbiomed.2024.108290}
}</code></pre>
  </div>
</section>
