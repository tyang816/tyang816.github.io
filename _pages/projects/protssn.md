---
permalink: /blogs/protssn/
title: "Semantical and geometrical protein encoding toward enhanced bioactivity and thermostability"
layout: venus-study
project: protssn
section: overview
lang: en
alt_url: /zh/blogs/protssn/
redirect_from:
- /projects/protssn/
- /pub/protssn/
- /project/protssn/
description: "ProtSSN gave up the multiple sequence alignment. We compare 30 model configurations and ask why changing the source of a structure affects some benchmarks more than others."
keywords: ["ProtSSN","eLife","ProteinGym","protein stability","geometric learning"]
---

<section class="post-lede" id="overview">
  <p>Open the first table of the ProtSSN paper and look at ΔTm and ΔΔG. A ProtSSN model leads each column. A few columns to the right, under Stability, the top score belongs to ESM-IF1.</p>
  <p>All three columns concern protein stability. Why does the answer change? It helps to ask which experiments went into each column.</p>
</section>

{% include venus-figure.html id="stats" %}

<section class="post-section" id="stability">
  <h2>Three meanings of stability in one table</h2>
  <p>ΔTm measures a change in melting temperature. ΔΔG measures a change in free energy. The paper collected 66 assays for the first and 36 for the second. ProteinGym’s Stability column covers a separate subset of deep mutational scans grouped by function. We used Spearman rank correlation in all three columns, but the models were ranking different sets of observations.</p>
  {% include venus-figure.html id="stability" title="Thirty model configurations across three benchmarks" note="Blue marks the individual ProtSSN model and the ensemble. A dash means the paper reports no value. ΔTm and ΔΔG have their own benchmarks. The remaining six columns cover ProteinGym v1 overall and its five categories." source="Table 1" %}
  <p>Select the ProtSSN ensemble. It scored 0.425 on ΔTm and 0.440 on ΔΔG. The latter was just below the individual model’s 0.442. Switch to ProteinGym stability and ESM-IF1 scores 0.624 against the ensemble’s 0.568. On ProteinGym overall, the order reverses again, at 0.422 and 0.451 respectively.</p>
  <p>An earlier version of this post quoted 0.449 from the project’s December 2023 leaderboard snapshot. The chart and text here use Table 1 of the published eLife paper so you can check the figures in one place.</p>
</section>

<section class="post-section" id="geometry">
  <h2>A residue has two sets of neighbors</h2>
  <p>Write out an amino acid sequence and the neighbors on either side of a position are easy to see. Fold the protein and two positions far apart on the page can end up close together. Both neighborhoods describe the same residue.</p>
  <p>We used ESM2 to represent sequence context and a graph to connect residues that are close in space. The graph network works with relative geometry. Rotate the entire protein and the relative position vectors rotate with it. The prediction for the same variant should stay the same. That’s why equivariance matters here.</p>
  <p>ProtSSN needs no new multiple sequence alignment to score a protein. Its pretrained language model has already seen large numbers of sequences. The phrase “alignment-free” describes what we need to supply at prediction time.</p>
</section>

<section class="post-section" id="structures">
  <h2>What happens if we swap the structure?</h2>
  <p>Sometimes we have two sets of coordinates for the same sequence, one from AlphaFold2 and the other from ESMFold. If the model is reading geometry, how much does that choice matter?</p>
  {% include venus-figure.html id="fold" title="Same scoring model, two sources of structure" note="The first two rows are reference models. The remaining nine are ProtSSN configurations. Compare the two Spearman correlations within each row across the four evaluations in Table 2." source="Table 2" %}
  <p>Take k20_h512. On the interaction subset, changing structures moved the score from 0.406 to 0.371, a difference of 0.035. On the catalysis subset it went from 0.449 to 0.439, a difference of 0.010. For ESM-IF1 on that same interaction subset the gap was 0.092.</p>
  <p>There’s a counterexample worth a look. In the ΔΔG comparison in Table 2, ESM-IF1 actually scored higher with the ESMFold structures. We measured how a downstream model ranked variants. That experiment alone cannot tell us which folding method is generally more accurate.</p>
</section>

<section class="post-section" id="reading">
  <h2>What I’d put next to the model name</h2>
  <p>If someone told me “we got 0.568 on stability,” I wouldn’t even know which table to open. The ProtSSN ensemble scored 0.568 Spearman on the ProteinGym v1 stability subset. A few extra words make that result much easier to compare.</p>
  <p>Later, we tried another way to represent geometry. <a href="/blogs/prosst/">ProSST</a> gave local shapes discrete tokens for a language model to read. With <a href="/blogs/venusrem/">VenusREM</a>, we brought in the history of the protein family as well. Reading the three papers together makes it easier to tell what information each model had at prediction time.</p>
</section>
