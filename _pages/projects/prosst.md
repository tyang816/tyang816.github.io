---
permalink: /blogs/prosst/
title: "ProSST: Protein Language Modeling with Quantized Structure and Disentangled Attention"
layout: venus-study
project: prosst
section: overview
lang: en
alt_url: /zh/blogs/prosst/
redirect_from:
- /projects/prosst/
- /pub/prosst/
- /project/prosst/
description: "A larger structural vocabulary helped ProSST predict masked residues. Why did downstream performance peak at 2,048 tokens? Explore three tables from the NeurIPS paper."
keywords: ["ProSST","NeurIPS 2024","structure tokens","disentangled attention"]
---

<section class="post-lede" id="overview">
  <p>If we wrote a protein’s three-dimensional structure as a string of words, how many words would we need?</p>
  <p>When we doubled the ProSST structural vocabulary from 2,048 to 4,096, validation perplexity fell from 9.033 to 8.880. From the training logs alone I would have picked the larger vocabulary. Then we ran the downstream evaluations. DeepLoc accuracy and all three ProteinGym metrics slipped a little. We went with <strong>2,048</strong>.</p>
</section>

{% include venus-figure.html id="stats" %}

<section class="post-section" id="vocabulary">
  <h2>Start with a vocabulary of one</h2>
  <p>Amino acids next to each other in a sequence appear next to each other on the page. Once the protein folds, residues dozens of positions apart can become neighbors. ProSST gives each position a second token that describes the shape of its local neighborhood. Similar shapes can share a token.</p>
  <p>My favorite control is K = 1. Every position gets the same structural token. The model gets an extra symbol to read, but that symbol cannot distinguish any two shapes. Spearman correlation on ProteinGym was 0.390, close to the 0.392 we measured without any structure tokens.</p>
  {% include venus-figure.html id="vocab" title="From zero to 4,096 structural tokens" note="The line connects the eight K settings at equal intervals in experiment order. The bars also include Foldseek and DSSP. Lower perplexity is better. DeepLoc scores are the reported mean accuracies." source="Table 3" p=9 %}
  <p>The first big change came between 1 and 20 tokens, when correlation rose from 0.390 to 0.438. The steps after that were uneven. Going from 128 to 512 added 0.002, while going from 1,024 to 2,048 added 0.019.</p>
  <p>Now switch to perplexity. The curve keeps falling. During pretraining the model has to recover hidden amino acids. Getting better at that task needn’t make it better at ordering variants by experimental outcome. The 0.006 gap between the two largest vocabularies is a useful reason to keep the choice of 2,048 specific to this comparison.</p>
</section>

<section class="post-section" id="attention">
  <h2>How should a model read two strings at once?</h2>
  <p>Each position in ProSST has an amino acid and a structural token. When two positions interact, the model can ask several questions. How do their amino acids relate? Does the amino acid at one position fit the structural context at the other? How far apart are they in the sequence?</p>
  <p>We score these relationships separately. That’s the disentangled attention in the paper’s title. Table 4 removes one part of the calculation at a time and measures what changes.</p>
  {% include venus-figure.html id="attention" title="Which relationships matter for which scores?" note="R, S and P denote residue, structure and position. A minus sign marks the interaction removed, with PE denoting positional encoding. The full model is blue. Rows reorder with the metric." source="Table 4" p=9 %}
  <p>Removing positional encoding took Spearman from 0.504 to 0.095. Standard self-attention gave 0.401. There are exceptions worth keeping in view. Removing the structure-to-residue interaction lowered Spearman to 0.475, yet NDCG edged up from 0.777 to 0.779.</p>
</section>

<section class="post-section" id="bench">
  <h2>A different metric puts a different model first</h2>
  <p>Spearman considers the ordering of the whole list. NDCG gives more weight to results near the top. Top-recall asks how many of the true high performers the model recovered. A single set of predictions can look quite different through each of those measures.</p>
  {% include venus-figure.html id="protein" title="Twenty model settings, three measures of ranking" note="These are the ProteinGym results from the NeurIPS 2024 paper. Asterisks mark ensemble versions as in the original table. Select a row and switch metrics to follow one model." source="Table 1" p=7 %}
  <p>ProSST led on Spearman at 0.504 and top-recall at 0.239. Select NDCG and Tranception-EVE moves to the top at 0.786. Whenever I describe a model as the best one here, I have to name the column.</p>
</section>

<section class="post-section" id="transfer">
  <h2>Why did we go back to six vocabulary sizes?</h2>
  <p>For a single model I would pick 2,048. Later, in <a href="/blogs/venusrem-harness/">VenusREM-Harness</a>, we used six different ProSST vocabulary sizes together in VenusREM2. Knowing which individual model scores highest tells us little about whether the models make the same mistakes.</p>
  <p>In our earlier work on <a href="/blogs/protssn/">ProtSSN</a>, a graph network worked directly with spatial neighbors. In ProSST, we gave those neighborhoods names the language model could read. I like putting the two papers side by side to see where the same structural information enters each model.</p>
</section>
