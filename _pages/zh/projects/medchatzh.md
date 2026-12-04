---
permalink: /zh/blogs/medchatzh/
title: "中文问诊模型用大规模典籍和问诊对话训了出来"
layout: default
project: medchatzh
section: overview
lang: zh-CN
alt_url: /blogs/medchatzh/
author_profile: true
description: MedChatZH：面向中医问诊的微调大语言模型（Computers in Biology and Medicine 2024）。
redirect_from:
- /zh/projects/medchatzh/
- /zh/pub/medchatzh/
- /zh/project/medchatzh/
---

<header class="project-hero">
  <p class="project-kicker">Computers in Biology and Medicine 2024</p>
  <h1>中文问诊模型用大规模典籍和问诊对话训了出来</h1>
  <p class="project-lede">
    一句流利的中文回答，仍可能不会中医问诊的说法。MedChatZH 从百川-7B 接着训，用的是典籍和指令对话。较小的那份对话和较大的那份，干的不是同一件事。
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

<section class="project-section" id="story">
  <h2>背景</h2>
<p>通用的中文模型可以写得很顺。中医问诊里的说法它常常用不上：证候怎么讲，方剂名怎么出现，以及回答在什么时候停下来、让人去看医生。</p>
  <h2>为什么这么做</h2>
<p>从百川-7B 接着训。典籍负责把说法和方剂名写进模型。对话负责让它回答一个具体的人。两种语料做的事不一样，所以都留下，并且把对话再分成一版更干净的和一版更大的混合集。</p>
  <h2>痛点和意义</h2>
<p>痛点是流利和会问诊不是一回事。意义是有一个能用中医文献和问诊口气说话的中文模型，同时把“该停下来就医”写进回答的形状里。放出的用途是研究。</p>
  <h2>做了什么</h2>
<p>大约 700 万条原始对话里，保留 76.4 万条质量更高的医疗指令对话，和 200 万条医疗与通用混合的对话，加上中医典籍。权重和数据都在 Hugging Face 的 tyang816/MedChatZH。对话、批量推理和本地网页分别是 <code>scripts/dialog.sh</code>、<code>scripts/inference.sh</code>、<code>scripts/interface.sh</code>。</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/medchatzh.png' | relative_url }}" alt="MedChatZH：中医与中文医疗问诊大模型概览" loading="lazy">
  <figcaption>MedChatZH 以 Baichuan-7B 为基座，结合中医文献与大规模医学指令数据，适配中文临床对话。</figcaption>
</figure>
  <h2>效果</h2>
<p>这一页上的例子是孩子肚子疼。回答是轻的先观察、喝点温水、饮食清淡，剧烈或拖得久就去看医生。论文和 README 里更长的例子，脱发、脑萎缩、晚期肺癌的辅助方、痤疮伴便秘，会点出方剂名，形状仍是建议加上一个停止条件。</p>
  <h2>分析</h2>
<p>76.4 万那一份让问诊的轮次更干净。200 万那一份让模型的话题宽一些，不至于只剩几条方剂。典籍陈述一种说法，对话回答一个人。段落里的方剂名是生成出来的文字，剂量和是否使用由医生决定。</p>
  <h2>需要关注</h2>
<p>输出会错，也会漏掉不该答的内容。它是一份问诊口气的草稿。许可是研究使用。</p>
  <h2>未来启发</h2>
<p>领域模型和通用模型的差别，可以落在语料的三种角色上：经典文本、干净的任务对话、以及防止收得太窄的混合对话。中医之外，别的有自己说法的临床场景也可以按这三种角色来准备数据。</p>
</section>

<section class="project-section">
  <h2>一段回答</h2>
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
  <h2>引用</h2>
  <p>若使用 MedChatZH，请引用：</p>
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
