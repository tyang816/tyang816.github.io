---
permalink: /blogs/venusrar/
title: "Rank-and-Reason: Multi-Agent Collaboration Accelerates Zero-Shot Protein Mutation Prediction"
layout: venus-study
project: venusrar
section: overview
lang: en
alt_url: /zh/blogs/venusrar/
description: "Of 30 Cas12i3 variants chosen by the VenusRAR agents, 14 beat wild type in the lab (46.7%). The two strongest measured 5.05× and 4.23× wild-type activity."
keywords: ["VenusRAR","Rank-and-Reason","ProteinGym","DMS99","Cas12i3","wet-lab validation","AI agents","zero-shot prediction"]
redirect_from:
- /projects/venusrar/
- /pub/venusrar/
- /project/venusrar/
---

<section class="post-lede" id="overview">
  <p>We gave VenusRAR 30 places on a Cas12i3 shortlist. How many of the agents’ picks would actually beat the wild type in the lab?</p>
  <p><strong>Fourteen of the 30 did, a hit rate of 46.7%.</strong> The two most active variants reached <strong>5.05× and 4.23×</strong> the activity of the wild type. Those two numbers tell us something the hit rate leaves out. A variant that barely clears the line and one that clears it fivefold each count as one hit.</p>
</section>

{% include venus-figure.html id="stats" %}

<section class="post-section" id="evidence">
  <h2>What happened to the 30 candidates the agents picked?</h2>
  <p>Most of the time, we evaluate a model on a dataset where someone has already done the experiments. Here, the agents had to commit to a list before we had the measurements. In the first round, Rank, they weighed the predictions of six protein models. In the second, Reason, a panel reviewed disagreements in the rankings, the structural evidence and the experimental feasibility of each choice.</p>
  <p>We tested all 30 on the final list. In <a href="https://arxiv.org/pdf/2602.00197v2#page=8">Figure 4b</a>, the dashed line marks wild-type activity, set to 1.00. Fourteen bars clear that line. The other 16 fall below it. The wild type itself is a reference and takes up none of the 30 places.</p>
  {% include venusrar-assay.html %}
  <p>Change the cutoff to twice wild-type activity. Three of the 30 still qualify. At four times, two remain. That puts the best result in perspective. Even with the two standouts set aside, the list still contains 12 other hits.</p>
  <p>How much did the second round of review contribute? We measured the final list in the lab. We would also need results for a separate Rank-only list to give that question a number for Cas12i3. For a side-by-side comparison, we turned to datasets where nearly every candidate had already been measured.</p>
</section>

<section class="post-section" id="budget">
  <h2>Does the agents’ second look change the shortlist?</h2>
  <p>We found 31 assays among the 217 in ProteinGym where researchers had measured more than 99% of single substitutions. That coverage gives ProteinGym-DMS99 its name. It also lets us compare two shortlists of the same length against the same experimental record.</p>
  <p>The definition of a hit changes here. In the Cas12i3 experiment we asked how many of our 30 picks beat the wild type. Hit 5 asks how many of the five best measured variants a list recovers. Top 5% counts the share of the list in the top five percent of the assay. Max tells us how good the best pick was.</p>
  {% include venus-figure.html id="budget" title="What did a second review change?" note="Values are means in percent. The dashed line gives the equal-weight ensemble baseline. Max uses scores scaled from zero to one within each assay, displayed as percentages. The axis adjusts to the selected comparison." source="Table 13" p=19 %}
  <p>Follow DeepSeek-Reasoner on Hit 5. With ten places, the score went from 1.29% to 2.58% after review. With forty, it went from 5.38% down to 4.73%. Keep the list at forty and switch to Max. That score rose from 68.42 to 69.50.</p>
  <p>Take two lists. The first contains the second- and third-best variants. The second contains the winner and no other member of the top five. Hit 5 favors the first list, two out of five against one. Max favors the second.</p>
  <p>I counted the changes across all five language models and four list sizes in Table 13. All 20 reported means improved on Max. On Hit 5, 15 rose, three fell and two were unchanged at the precision shown. These comparisons reuse the same assays, so the count describes a pattern across settings.</p>
</section>

<section class="post-section" id="global">
  <h2>Where does the language model help?</h2>
  <p>There’s one more way to judge the agents. How closely does the entire ranking match the experimental results? Across 217 ProteinGym assays, DeepSeek-Reasoner on its own averaged a Spearman rank correlation of 0.159. Two protein models, VenusREM and AIDO-Protein-RAG, each scored 0.518.</p>
  <p>We got to 0.542 simply by giving six specialist models equal weight. In the first stage of VenusRAR, called Rank, a language model considers what is known about the protein when deciding how much weight to give each specialist. The average reached 0.551.</p>
  {% include venus-figure.html id="global" title="Rank correlation for 15 methods on ProteinGym" note="Choose a functional category to reorder the chart. Overall uses the paper’s reported average. The two VenusRAR entries are in dark blue. Switch to stability and they trade places." source="Table 1" p=5 %}
  <p>The gap from 0.518 to 0.551 is 0.033. It would be easy to credit all of that to the language model. But moving from the single baseline to an equal-weight ensemble already accounts for 0.024 of the observed gap. Holding the six specialists fixed gives a closer comparison. The two ways of combining their scores differ by 0.009.</p>
  <p>Binding went from 0.478 to 0.497. Stability went the other way, from 0.661 to 0.658. What if we change the language model? In <a href="https://arxiv.org/pdf/2602.00197v2#page=18">Appendix Table 11</a>, the five models averaged between 0.543 and 0.551. The one at the top was DeepSeek-Reasoner, the same model that scored 0.159 on its own. Deciding how much to trust six specialists tests a different skill from making the prediction alone.</p>
  <p class="figure-note">A note on the data. For the equal-weight ensemble and DeepSeek-Reasoner, Tables 1 and 11 give the expression and organismal fitness values in opposite orders. The chart follows Table 1. Both tables agree on the overall scores.</p>
</section>

<section class="post-section" id="context">
  <h2>Which result would I put first?</h2>
  <p>For the team that ran the Cas12i3 experiments, I’d start with the 14 hits. That count tells us how often the agents beat the starting point in this experiment. The two strongest measurements tell them how much better. Neither answer can be read off a correlation of 0.551.</p>
  <p>In the <a href="/blogs/baground/">BaGround blind screen</a>, we saw a similar gap between a good ranking and an early hit. A model could rank the library well yet put its first binder at number twelve. If the lab only has ten slots, it goes home empty-handed.</p>
</section>
