---
permalink: /blogs/venusfactory/
title: "VenusFactory: An Integrated System for Protein Engineering with Data Retrieval and Language Model Fine-Tuning"
layout: venus-study
project: venusfactory
section: overview
lang: en
alt_url: /zh/blogs/venusfactory/
description: "VenusFactory compares four protein language models on 22 datasets. Explore how freezing, LoRA and SES-Adapter change the scores and parameter counts."
keywords: ["VenusFactory","ACL 2025","protein language models","LoRA","SES-Adapter"]
redirect_from:
- /projects/venusfactory/
- /pub/venusfactory/
- /project/venusfactory/
---

<section class="post-lede" id="overview">
  <p>Freeze the ESM2 backbone and train the prediction head, and you get 66.52% accuracy on DeepSol. With LoRA the score rises to 74.41%. If that were the only result I saw, I would be inclined to recommend fine-tuning.</p>
  <p>Now look a few columns to the right in the same table. On GO-CC, the same change takes ESM2 from 57.74 to 46.09 on maximum F₁. All three other backbones in the paper show the same reversal.</p>
  <p>When we built VenusFactory, we wanted to make comparisons like this easier to check. A claim that fine-tuning helps immediately raises two questions for me. On which datasets? And does the result hold when I change the model? We brought data retrieval, training and evaluation into one open-source toolkit to make those questions easier to answer.</p>
</section>

{% include venus-figure.html id="stats" %}

<section class="post-section" id="tasks">
  <h2>Ask the same question on a different dataset</h2>
  <p>DeepSol asks whether a protein is soluble. GO-CC asks which cellular components are associated with a protein and allows multiple answers. They use different metrics. I start by comparing training methods within a dataset and then check whether the ordering survives a change of task.</p>
  {% include venus-figure.html id="tasks" title="Four backbones across 22 datasets" note="Switch from DeepSol to GO-CC and follow the bars for each backbone. Accuracy and maximum F₁ are percentages. Spearman correlations are multiplied by 100. Seven datasets report only Freeze and LoRA. Dashes indicate missing results." source="Tables 2 and 3" p=4 %}
  <p>Even a second solubility dataset can change the answer. On DeepSol, LoRA beats Freeze for all four models. On DeepSoluE, the only model that gains is ProtBert, from 53.55 to 55.32. For ESM2 the difference is small, 54.58 versus 54.23. I would want to see that 0.35-point gap over several random seeds before drawing a conclusion.</p>
  <p>I paired the LoRA and Freeze entries for every backbone and dataset in the two tables. LoRA scored higher in 56 of 88 comparisons and lower in 32. Counting wins preserves the direction of the change across unlike metrics. It also gives a fraction of a point the same weight as a double-digit gain.</p>
</section>

<section class="post-section" id="sizes">
  <h2>Why does a frozen model still have a million trainable parameters?</h2>
  <p>Take ESM2-650M. Freeze holds the pretrained weights fixed. The prediction head still learns, accounting for 1.66 million trainable parameters in Table 7. LoRA adds trainable weights inside the model, bringing the count to 3.67 million. SES-Adapter also processes structural information and has 14.86 million trainable parameters in this comparison.</p>
  {% include venus-figure.html id="sizes" title="How many parameters change during training?" note="Switch between millions of trainable parameters and their share of each model’s total. These counts come from the paper. Memory use and runtime also depend on sequence length and structural processing." source="Table 7" p=11 %}
  <p>With ProtT5-XL-U50, LoRA trains 4.00 million parameters. That is more than for ESM2, yet its share is smaller, 0.33% versus 0.56%. Both statements are true. The denominator changes with the backbone.</p>
  <p>There is another wrinkle. SES-Adapter receives structural information in these experiments. A gap between it and LoRA includes differences in the inputs as well as the adaptation method. Isolating the contribution of structure would take a separate controlled comparison.</p>
</section>

<section class="post-section" id="system">
  <h2>Which version of the data did we use?</h2>
  <p>Two papers can both report a localization result and be answering different questions. DeepLocBinary has two classes. DeepLocMulti has several and requires one answer. DeepLoc2Multi allows several labels per protein. The first two report accuracy, the last reports maximum F₁, and their test sets contain 1,728, 2,742 and 2,744 examples, respectively.</p>
  <p>Those details appear in <a href="https://aclanthology.org/2025.acl-demo.23.pdf#page=12">Appendix Table 8</a>. They determine how to read the main results. VenusFactory keeps the data splits, labels and evaluation conventions together for each task. Its command line and graphical interface share those conventions.</p>
  <p>One protein can also have multiple records. UniProt provides sequences and annotations, RCSB PDB archives experimental structures, AlphaFold DB provides predicted structures, and InterPro describes families and domains. Bringing retrieval into the toolkit makes it easier to trace an input back to its source when results disagree.</p>
</section>

<section class="post-section" id="reading">
  <h2>Why show four models when the toolkit supports over forty?</h2>
  <p>At the time of the ACL 2025 paper, VenusFactory supported over forty protein language models and over forty datasets. The main results cover four backbones and 22 datasets. The first set of numbers describes the software. The second describes the comparisons we actually ran and plotted here.</p>
  <p>Coming back to these results, the column I most want to keep is GO-CC. Whenever I see an improvement on a new task, it reminds me to ask how far a frozen backbone would have gone.</p>
  <p>With <a href="/blogs/venusfactory2/">VenusFactory2</a> we took up a different question. If a researcher supplies only a question, can an agent work out what evidence is needed and check the answer?</p>
</section>
