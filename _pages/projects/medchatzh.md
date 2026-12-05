---
permalink: /blogs/medchatzh/
title: "Adapting Language Models to Traditional Chinese Medicine Consultations"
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
description: 'A fluent Chinese response still misses how a TCM consultation actually works. MedChatZH continues pretraining and instruction tuning from Baichuan-7B across classical texts, 764K curated medical dialogues, and 2M mixed dialogues.'
---

<header class="project-hero">
  <p class="project-kicker">Computers in Biology and Medicine 2024 · Clinical NLP · Chinese Medical LLM</p>
  <h1>Adapting Language Models to Traditional Chinese Medicine Consultations</h1>
  <p class="project-lede">
    A fluent Chinese response still misses how a TCM consultation actually works. MedChatZH continues pretraining and instruction tuning from Baichuan-7B across three distinct data roles—classical texts, 764K curated medical dialogues, and 2M mixed dialogues—to align tone, domain vocabulary, and clinical referral boundaries.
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

<p>
  General-purpose Chinese language models can write fluent prose while still missing the structure of a traditional Chinese medicine (TCM) consultation—how syndromes are named, how formulas are referenced in context, and when an answer should stop and direct the patient to a clinician. Fluency alone does not teach consultation discipline.
</p>
<p>
  MedChatZH, published in <em>Computers in Biology and Medicine</em> (2024), adapts Baichuan-7B for Chinese medical and TCM dialogue by separating domain knowledge from conversational skill. Rather than pooling all training data into one undifferentiated corpus, it assigns distinct roles to classical literature, clean consultation turns, and broader mixed dialogues—releasing both model weights and data for research use.
</p>

<section class="project-section">
  <h2>Three Data Roles and Open-Source Tooling</h2>
  <p>
    Filtered from roughly 7 million raw dialogues alongside curated classical TCM texts, the released training mixture keeps each corpus responsible for a specific capability. Weights and datasets are hosted together at <a href="https://huggingface.co/tyang816/MedChatZH" target="_blank" rel="noopener noreferrer">tyang816/MedChatZH</a> on Hugging Face, accompanied by ready-to-run shell scripts for local interaction and inference:
  </p>
  <div class="project-table-wrap">
    <table class="project-table project-table--prose">
      <thead>
        <tr>
          <th>Component</th>
          <th>Scale / Entry Point</th>
          <th>Role in MedChatZH</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Classical TCM texts</td>
          <td>Curated traditional medical literature</td>
          <td>Grounds the model in TCM doctrine, terminology, and formula names</td>
        </tr>
        <tr>
          <td>Clean medical dialogues</td>
          <td>764K high-quality medical instruction dialogues</td>
          <td>Teaches focused, patient-facing consultation turns and structured advice</td>
        </tr>
        <tr>
          <td>Mixed dialogues</td>
          <td>2M combined medical and general dialogues</td>
          <td>Preserves topical breadth so the model does not collapse onto a narrow set of formulas</td>
        </tr>
        <tr>
          <td>Local workflows</td>
          <td><code>scripts/dialog.sh</code>, <code>scripts/inference.sh</code>, <code>scripts/interface.sh</code></td>
          <td>Runs interactive chat, batch inference, and the local web interface from <a href="https://github.com/tyang816/MedChatZH" target="_blank" rel="noopener noreferrer">tyang816/MedChatZH</a></td>
        </tr>
      </tbody>
    </table>
  </div>
  <figure class="project-figure">
    <img src="{{ '/images/papers/medchatzh.png' | relative_url }}" alt="MedChatZH overview" loading="lazy">
    <figcaption>MedChatZH overview. MedChatZH adapts Baichuan-7B with TCM literature and large-scale medical instruction data for Chinese clinical dialogue.</figcaption>
  </figure>
</section>

<section class="project-section">
  <h2>Consultation Behavior and Sample Dialogue</h2>
  <p>
    Across both simple triage questions and complex TCM consultations, MedChatZH is shaped to pair supportive guidance with explicit clinical escalation. Longer examples in the paper and README—covering alopecia, cerebral atrophy, adjunctive formulas in late-stage lung cancer, and acne with constipation—reference traditional formulas while preserving the same "advice plus referral boundary" structure.
  </p>
  <p>
    On a routine pediatric abdominal pain query, the model suggests observation for mild symptoms, warm water or light saline, and bland, easily digestible food—while advising prompt medical evaluation if the pain is severe or persistent:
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
  <h2>Clinical Boundaries and Transferable Data Design</h2>
  <p>
    Because classical literature states doctrine while a consultation answers an individual patient, outputs from MedChatZH must be treated strictly as consultation-style draft text. The release is licensed for research use: generated answers can be inaccurate or fail to refuse unsafe queries, and any formula name appearing in a paragraph is generated text—whether to use a formula and at what dosage remains strictly a clinician's decision.
  </p>
  <p>
    Beyond TCM, the data split behind MedChatZH highlights a practical pattern for domain adaptation in specialized clinical settings: pairing canonical domain texts, clean task-specific dialogues, and a broad mixed corpus lets a compact backbone adopt specialized clinical discourse without narrowing into brittle, repetitive outputs.
  </p>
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
