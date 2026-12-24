---
permalink: /blogs/venusrar/
title: "Rank-and-Reason: Multi-Agent Collaboration Accelerates Zero-Shot Protein Mutation Prediction"
layout: venus-study
project: venusrar
section: overview
lang: en
alt_url: /zh/blogs/venusrar/
description: "VenusRAR on ProteinGym. Compare global rankings across 217 assays, then see how often a second round of reasoning helps on 31 densely measured assays."
keywords: ["VenusRAR","Rank-and-Reason","ProteinGym","DMS99","zero-shot prediction"]
redirect_from:
- /projects/venusrar/
- /pub/venusrar/
- /project/venusrar/
---

<section class="post-lede" id="overview">
  <p>Suppose you predict the top five finishers in a race of ten thousand people but get much of the field out of order. I predict the field almost perfectly and miss the winner. Which of us made the better prediction?</p>
  <p>That question came up when we built VenusRAR. On ProteinGym, Spearman’s rank correlation measures how closely a model orders the full set of variants. In the lab, someone might read only the first ten rows. We wanted to know where a language model helped in each evaluation.</p>
</section>

{% include venus-figure.html id="stats" %}

<section class="post-section" id="global">
  <h2>How much of the 0.551 can we credit to the language model?</h2>
  <p>Across 217 ProteinGym assays, DeepSeek-Reasoner on its own averaged a Spearman correlation of 0.159. Two protein models, VenusREM and AIDO-Protein-RAG, each scored 0.518.</p>
  <p>We got to 0.542 simply by giving six specialist models equal weight. In the first stage of VenusRAR, called Rank, a language model considers what is known about the protein when deciding how much weight to give each specialist. The average reached 0.551.</p>
  {% include venus-figure.html id="global" title="Rank correlation for 15 methods on ProteinGym" note="Choose a functional category to reorder the chart. Overall uses the paper’s reported average. The two VenusRAR entries are in dark blue. Switch to stability and they trade places." source="Table 1" p=5 %}
  <p>The gap from 0.518 to 0.551 is 0.033. It would be easy to credit all of that to the language model. But moving from the single baseline to an equal-weight ensemble already accounts for 0.024 of the observed gap. Holding the six specialists fixed gives a closer comparison. The two ways of combining their scores differ by 0.009.</p>
  <p>Binding went from 0.478 to 0.497. Stability went the other way, from 0.661 to 0.658. What if we change the language model? In <a href="https://arxiv.org/pdf/2602.00197v2#page=18">Appendix Table 11</a>, the five models averaged between 0.543 and 0.551. The one at the top was DeepSeek-Reasoner, the same model that scored 0.159 on its own. Deciding how much to trust six specialists tests a different skill from making the prediction alone.</p>
  <p class="figure-note">A note on the data. For the equal-weight ensemble and DeepSeek-Reasoner, Tables 1 and 11 give the expression and organismal fitness values in opposite orders. The chart follows Table 1. Both tables agree on the overall scores.</p>
</section>

<section class="post-section" id="budget">
  <h2>What changes when we only count the first ten rows?</h2>
  <p>To know whether a model missed the best five variants, we need to know which five were best. Sparse measurements make that difficult. We kept the 31 assays in which more than 99% of single substitutions had been measured. That coverage threshold gives ProteinGym-DMS99 its name.</p>
  <p>We compared two lists of the same length. Rank gives the initial order. Reason revisits the choices in a second round of review. Hit 5 measures recovery of the five best measured variants. Top 5% asks what fraction of the list falls in the top five percent of the assay. Max looks at the single best result on the list.</p>
  {% include venus-figure.html id="budget" title="What did a second review change?" note="Values are means in percent. The dashed line gives the equal-weight ensemble baseline. Max uses scores scaled from zero to one within each assay, displayed as percentages. The axis adjusts to the selected comparison." source="Table 13" p=19 %}
  <p>Follow DeepSeek-Reasoner on Hit 5. With ten places, the score went from 1.29% to 2.58% after review. With forty, it went from 5.38% down to 4.73%. Keep the list at forty and switch to Max. That score rose from 68.42 to 69.50.</p>
  <p>Imagine that one shortlist includes the runners who finished second and third. Another includes the winner and nobody else in the top five. The first list recovers two of the top five. The second recovers only one, but it wins on Max.</p>
  <p>I counted the changes across all five language models and four list sizes in Table 13. All 20 reported means improved on Max. On Hit 5, 15 rose, three fell and two were unchanged at the precision shown. These comparisons reuse the same assays, so the count describes a pattern across settings.</p>
</section>

<section class="post-section" id="evidence">
  <h2>What did the 14 experimental hits establish?</h2>
  <p>In the Cas12i3 experiment, 14 of 30 candidates showed higher activity than the wild type. That gives a positive rate of 46.7%. The experimental threshold was wild-type activity. Hit 5 sets the bar at the five best measured results in an entire assay. The two percentages have different denominators and different meanings.</p>
  <p>The experiment gave us a count of positives. To attribute any of those positives to the second review, we would also need the outcome for a Rank-only list of the same size. The 30 measurements alone cannot tell us that. See <a href="https://arxiv.org/pdf/2602.00197v2#page=8">Figure 4</a> for the experimental results.</p>
</section>

<section class="post-section" id="context">
  <h2>Why I would keep both scorecards</h2>
  <p>Looking only at the overall averages, 0.542 and 0.551 seem close. Quoting the largest relative improvement can hide how small the starting number was. I want to know how well the model ordered the field, how good its best pick was and how many of the top five it missed.</p>
  <p>We ran into the same issue in the <a href="/blogs/baground/">BaGround blind screen</a>. A model could rank the library well yet put its first binder at number twelve. My first question when I see a result like that is how many places the lab had.</p>
</section>
