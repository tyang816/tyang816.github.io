---
permalink: /blogs/medchatzh/
title: "A Chinese clinic model was trained on a large body of classical texts and dialogues"
layout: default
project: medchatzh
section: overview
lang: en
alt_url: /zh/blogs/medchatzh/
author_profile: true
redirect_from:
- /projects/medchatzh/
- /pub/medchatzh/
- /project/medchatzh/
description: 'MedChatZH: a tuning LLM for traditional Chinese medicine consultations
  (Computers in Biology and Medicine 2024).'
---

<header class="project-hero">
  <p class="project-kicker">Computers in Biology and Medicine 2024</p>
  <h1>A Chinese clinic model was trained on a large body of classical texts and dialogues</h1>
  <p class="project-lede">
    A fluent Chinese answer can still miss how a traditional-medicine consultation is phrased. MedChatZH continues from Baichuan-7B on classical books and instruction dialogues. The smaller dialogue set and the larger one are doing different jobs.
  </p>
  <p class="project-authors">
    Yang Tan, Zhixing Zhang, Mingchen Li, Fei Pan, Hao Duan, Zijie Huang, Hua Deng, Zhuohang Yu, Chen Yang, Guoyang Shen, Peng Qi, Chengyuan Yue, Yuxian Liu, Liang Hong, Huiqun Yu, Guisheng Fan, Yun Tang
  </p>
  <div class="project-cta">
    <a class="project-btn project-btn--primary" href="https://doi.org/10.1016/j.compbiomed.2024.108290" target="_blank" rel="noopener noreferrer">Paper</a>
    <a class="project-btn project-btn--ghost" href="https://www.researchgate.net/profile/Yang-Tan-33/publication/378954165_MedChatZH_A_tuning_LLM_for_traditional_Chinese_medicine_consultations/links/665fddc716dcf74fcec20c20/MedChatZH-A-tuning-LLM-for-traditional-Chinese-medicine-consultations.pdf" target="_blank" rel="noopener noreferrer">PDF</a>
    <a class="project-btn project-btn--ghost" href="https://github.com/tyang816/MedChatZH" target="_blank" rel="noopener noreferrer">Code</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/tyang816/MedChatZH" target="_blank" rel="noopener noreferrer">Model</a>
    <a class="project-btn project-btn--ghost" href="https://huggingface.co/datasets/tyang816/MedChatZH" target="_blank" rel="noopener noreferrer">Dataset</a>
  </div>
</header>

<section class="project-section" id="story">
  <h2>Background</h2>
<p>A general Chinese model can write fluently and still miss how a traditional-medicine consultation is phrased: how a syndrome is named, how a formula appears, and when the answer stops and sends the person to a clinician.</p>
  <h2>Why this way</h2>
<p>Training continues from Baichuan-7B. The classics carry the doctrine and the formula names into the model. The dialogues teach it to answer a particular person. The two corpora do different jobs, so both stay, and the dialogues are split again into a cleaner set and a larger mixed set.</p>
  <h2>The pain, and why it matters</h2>
<p>The pain is that fluency and knowing how to consult are different. The point is a Chinese model that can speak with TCM texts and in the tone of a consultation, and that builds “stop and see a clinician” into the shape of the answer. The release is for research.</p>
  <h2>What was done</h2>
<p>From about 7 million raw dialogues, the release keeps 764 thousand higher-quality medical instruction dialogues and 2 million mixed medical and general dialogues, plus the TCM books. Weights and data are both at tyang816/MedChatZH on Hugging Face. Chat, batch inference, and the local web view are <code>scripts/dialog.sh</code>, <code>scripts/inference.sh</code>, and <code>scripts/interface.sh</code>.</p>

<figure class="project-figure">
  <img src="{{ '/images/papers/medchatzh.png' | relative_url }}" alt="MedChatZH overview: Chinese medical and TCM consultation LLM" loading="lazy">
  <figcaption>MedChatZH adapts Baichuan-7B with TCM literature and large-scale medical instruction data for Chinese clinical dialogue.</figcaption>
</figure>
  <h2>What came of it</h2>
<p>The sample on this page is a child with abdominal pain. The answer says to watch a mild case, offer warm water, keep food bland, and see a clinician if the pain is severe or lasts. Longer examples in the paper and the README, alopecia, cerebral atrophy, adjunctive formulas in late-stage lung cancer, acne with constipation, name formulas, and the shape is still advice plus a stop.</p>
  <h2>The analysis</h2>
<p>The 764 thousand keep consultation turns clean. The 2 million keep the topics wider, so the model does not shrink to a handful of formulas. A classic states a doctrine. A dialogue answers a person. A formula name in the paragraph is generated text. The dose, and whether to use it, is a clinician’s decision.</p>
  <h2>What to keep in view</h2>
<p>The output can be wrong, and it can miss something it should have refused. It is a draft in the tone of a consultation. The license is research use.</p>
  <h2>Where this points</h2>
<p>The difference between a domain model and a general model can sit in three roles for the data: classical text, clean task dialogue, and a mixed set that keeps the model from shrinking. Beyond TCM, other clinical settings with their own way of speaking can prepare data in those three roles.</p>
</section>

<section class="project-section">
  <h2>A sample answer</h2>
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
  <h2>Citation</h2>
  <p>If you use MedChatZH, please cite:</p>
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
