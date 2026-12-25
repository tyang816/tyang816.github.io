---
permalink: /blogs/venusrem/
title: "From high-throughput evaluation to wet-lab studies: advancing mutation effect prediction with a retrieval-enhanced model"
layout: venus-study
project: venusrem
section: overview
lang: en
alt_url: /zh/blogs/venusrem/
redirect_from:
- /projects/venusrem/
- /pub/venusrem/
- /project/venusrem/
description: "Of ten variants tested in the VenusREM study, eight improved activity and three also improved thermal stability. How much does an overall ranking tell us about those hits?"
keywords: ["VenusREM","ProteinGym","retrieval","wet-lab validation"]
---

<section class="post-lede" id="overview">
  <p>How many of the ten candidates VenusREM picked did better in the lab? Before I answer, I need to know whether you care about activity alone or whether thermal stability has to improve as well.</p>
  <p>For activity alone, the answer was <strong>eight</strong>. For both properties, it was <strong>three</strong>. We spent a lot of space in the paper on leaderboards. Looking back, I would start with those two numbers.</p>
</section>

{% include venus-figure.html id="stats" %}

<section class="post-section" id="lab">
  <h2>Ten candidates, two answers</h2>
  <p>We tested the ten candidates in a DNA polymerase study. Figures 3d and 3e put activity and thermal stability side by side. Both use the starting template, C3, as the reference.</p>
  {% include venusrem-results.html %}
  <p>Three of the eight candidates with improved activity also gained thermal stability. If you ask what fraction of the activity hits improved on both measures, the answer is 3/8. I use 3/10 here because all ten places on the original list cost us an experiment.</p>
  <p>All ten observations come from one system. The 80% figure describes the activity results for this particular list. A different protein or a different definition of a hit could give a very different answer.</p>
</section>

<section class="post-section" id="ranking">
  <h2>First on average, first in 49 of 217 assays</h2>
  <p>On ProteinGym, we could ask a much broader question. Figure 2a counts how often each model finished in each position across 217 assays. VenusREM had the highest average Spearman correlation. It came first in 49 individual assays. That leaves 168 in which it didn’t.</p>
  {% include venus-figure.html id="rem" title="Nineteen models across five functional categories" note="Switch from activity to stability and follow VenusREM in blue. The models and scores come from the paper’s comparison." source="Table 1" %}
  <p>I usually start with the two rows for VenusREM and <a href="/blogs/prosst/">ProSST</a>. Their averages were 0.518 and 0.507, a gap of 0.011. In the activity column the gap widened to 0.023. On stability the order flipped, with ProSST at 0.653 and VenusREM at 0.649.</p>
  <p>Spearman correlation compares the predicted order with the measured order across an entire assay. It leaves open the question we started with. How many of the first ten actually beat the starting template?</p>
</section>

<section class="post-section" id="retrieval">
  <h2>What does retrieval add?</h2>
  <p>Imagine two positions that look much the same in a protein structure. Now look at the sequences of related proteins. One position hardly varies across the family. At the other, several amino acids appear. The family history tells us something that was hard to see in the local geometry.</p>
  <p>ProSST learned relationships between sequence and structure during pretraining. VenusREM also consults an alignment of relatives of the particular protein being scored. We call the prediction zero-shot because the model has access to these family sequences without having been fine-tuned on the target assay’s activity labels.</p>
  <p>To see what changes with retrieval, I’d turn to <a href="https://academic.oup.com/bioinformatics/article/41/Supplement_1/i401/8199374">Figure 2b</a>. It compares retrieval settings on a randomly sampled 10% validation subset. The curves stay close together over much of the comparison. The 0.011 gap in Table 1 compares two systems on the full benchmark. Those are different experiments.</p>
</section>

<section class="post-section" id="limits">
  <h2>How many hits can we credit to retrieval?</h2>
  <p>The eight activity hits alone can’t tell us. We measured the final list. We’d need a second, equally sized list chosen without retrieval and tested under the same conditions to count the extra hits.</p>
  <p>We came back to that problem in <a href="/blogs/venusrar/">VenusRAR</a>, where we could separate list size, recovery of the true top five and the best individual outcome. Later, in <a href="/blogs/venusrem-harness/">VenusREM-Harness</a>, we extended the comparison to 71 configurations. Each point in that plot gives the same model’s score before and after calibration, so you can see which models gained the most.</p>
</section>
