---
permalink: /blogs/baground/
title: "Benchmarking large language models for antibody binding prediction with BaGround"
layout: baground
project: baground
image: /images/social/baground-en.png
image_alt: "BaGround compares 12 LLMs across 136 targets and three antibody binding evaluation settings."
section: overview
lang: en
alt_url: /zh/blogs/baground/
description: "BaGround evaluates 12 general-purpose LLMs across 136 antibody binding targets. Compare language and folding models on patent records, independent retests and blinded screens."
keywords: [BaGround, antibody binding prediction, large language models, protein folding, POISK, AbGround, IL-7Rα]
---

<section class="post-lede">
  <p>Antibody design can produce far more candidates than a lab can test. Given just the amino acid sequences of the antibodies and their target, can a large language model pick out the binders?</p>
  <p>We built BaGround to evaluate 12 general-purpose LLMs across 136 targets. We compared their scores with those of protein folding models, starting with public patent records and ending with blinded screens of previously unpublished antibodies.</p>
  <ul class="contrib-list">
    <li><strong>Patent screening.</strong> Claude Fable 5.2 ranked the patent binder first in 42.1% of lists of 50, ahead of all six folding models. Of the other eleven LLMs, only Gemini 4 Carbon beat the 2% random baseline.</li>
    <li><strong>Independent retests.</strong> Of 123 published single-domain antibodies, 46 bound on retest. Doubao Seed 2.1 Pro scored 86.2% against the published claims and 32.0% against the retests with exactly the same predictions.</li>
    <li><strong>Blinded screening.</strong> On IL-7Rα, all four folding models outperformed every LLM by average precision. The best LLM recovered 0.58 expected binders in ten selections, compared with 0.41 for random selection.</li>
  </ul>
</section>

{% include baground-budget.html %}

<section class="post-section" id="results">
  <h2>Why patent performance didn’t carry over</h2>
  <p>Fable led the patent screen. In the IL-7Rα blind screen, it recovered just 0.05 expected binders in ten picks. One difference between the tests was the company each binder kept.</p>
  <p>In the blind screen the lab tested candidates from the same library. Patents rarely supply dozens of measured negatives for each binder. POISK drew some decoys from healthy donors’ antibody repertoires and generated the rest computationally. A model that can recognize where an antibody came from already has an advantage.</p>
  <p>We tested a simple rule that never looks at the antigen. As antibodies mature, they can accumulate mutations. Given two candidates, pick the one whose heavy chain is less similar to its closest human germline V gene. Across 192 pairs, that rule favored the patent antibody 93.6% of the time, giving each target equal weight. The source cue was strong. How much was Fable learning from the antigen?</p>

  <h3>Substituting an unrelated antigen</h3>
  <p>On the 190 pairs with complete scores from all models, Fable preferred the patent antibody 91.9% of the time. Give both antibodies the same unrelated antigen and that preference persists in 76.1% of comparisons. We don’t have binding measurements for every substituted pair, so the second number measures preference alone.</p>
  <p>Counting wins misses a change in the margin. For example, suppose a pair scores 90 and 60, then 65 and 60 after the swap. The same antibody wins twice, but its lead shrinks from 30 points to five. We asked how often the margin favored the original antigen. With half credit for ties and equal weight per target, Fable scored 70.8%. The antigen did affect its choice. <a href="https://arxiv.org/pdf/2612.21346v1#page=36">Table S14</a> gives the comparison for all twelve LLMs.</p>

  <figure class="figure-card comparison" data-comparison="swap" hidden></figure>

  <h3>Recognizing an antigen and locating its binding site</h3>
  <p>Given an antigen sequence, Fable named all 45 correctly under each of three prompt wordings. Gemini and Hunyuan Hy4 averaged 85.9% and 84.4%. Reversing the question was much harder. Given an antibody, which antigen does it bind? Across 192 antibodies, Fable led with 14.2% accuracy. Gemini came second at 3.6%.</p>
  <p>To locate the epitope, a model could name several positions on the antigen. We counted even one overlap with a patent annotation as a hit. Fable hit 60.0% of the time. Picking the same number of positions at random for each response would already yield 54.8%.</p>
  <figure class="figure-card comparison" data-comparison="sequence" hidden></figure>
  <p>We also asked the models to read a heavy-chain sequence up to a position in the CDR-H3 loop and predict the next amino acid. Gemini ranked second at naming antigens. Across these 56 positions it averaged 17.3% accuracy, well behind MiniMax at 25.0%.</p>
  <p>The CD123 example in <a href="https://arxiv.org/pdf/2612.21346v1#page=12">Figure 4</a> illustrates what moved Fable’s score. The original pair scored 93. Hiding ten predicted contact positions brought the score down to 90, close to the 92 it gave when we hid ten distant positions. Replacing the whole antigen dropped the score to 58.</p>
  <details>
    <summary>How much can the masking experiment tell us?</summary>
    <p>We selected 23 antibodies where Fable already distinguished between antigens and the folding model predicted the interface with high confidence. Masking contacts lowered scores by 2.53 points relative to masking a distant patch. The 95% target-bootstrap interval ran from −5.84 to 0.47. The original antigen retained 90.6% of its advantage over an unrelated one. The contacts were predicted, and hiding them usually interrupted more separate stretches of sequence. We measured a response to missing input. We made no binding measurements on those changes.</p>
  </details>
</section>

<section class="post-section" id="datasets">
  <h2>Datasets and experimental labels</h2>
  <div class="task-flow">
    <article><span>01</span><h3>POISK patents</h3><p>1,620 lists of 50 across 25 target proteins. A separate panel of 495 affinity measurements covers 97 targets.</p></article>
    <article><span>02</span><h3>AbGround retests</h3><p>123 published single-domain antibodies across 23 targets. We scored each prediction against the published claim and the independent retest.</p></article>
    <article><span>03</span><h3>AbGround blind screens</h3><p>221 IL-7Rα candidates for ranking. All 105 PD-L1 candidates tested negative, letting us measure false positives.</p></article>
  </div>

  <h3>How many binders did the most accurate model find?</h3>
  <p>Every one of the 123 single-domain antibodies (VHHs) in the literature panel was reported to bind. A model that always says yes gets a perfect score against the publications. Independent retests confirmed 46 binders. Another 76 showed no measurable binding. One failed purification and counted as negative, though that failure gives no direct evidence about binding. The retests describe outcomes under those particular conditions.</p>
  <p>Doubao and Kimi often predicted binding. Against the retests, Doubao’s accuracy fell to 32.0% and Kimi’s fell from 82.7% to 37.9%. Fable rarely said yes and led the LLMs on retest accuracy at 62.9%. Yet it found only seven of the 46 binders on average. Calling every candidate negative would have scored 62.6%.</p>
  <p>Consider two antibodies against CCL2. The weaker binder in the published measurements was the only one that bound on retest. With the first prompt, seven of the twelve LLMs ranked it higher. Only two called both outcomes correctly. If I can afford to test one first, getting the order right helps. I’d want stronger evidence before discarding the other one.</p>

  <h3>A false positive with a score of 96</h3>
  <p>When we asked Kimi K3.1 Pro to explain its PD-L1 scores, it gave one antibody 96 out of 100 and pointed to a resemblance to KN035, a known binder. The sequences matched at 103 of 130 positions. But in CDR-H3, a loop that often makes direct contact with the antigen, only seven of 21 positions matched. The candidate showed no measurable binding.</p>
  <p>In fact, none of the 105 PD-L1 candidates bound. Kimi called 104 positive on average. Requiring seven of twelve LLMs to vote yes still produced 64, 91 and 75 false positives across prompts, an average of 76.7. Keep each model’s total number of yes votes and independently shuffle which candidates receive them, and we’d expect 76.5 to pass. How often the models said yes already accounted for almost the entire count.</p>
  <figure class="figure-card comparison" data-comparison="classification" hidden></figure>
</section>

<section class="post-section" id="method">
  <h2>How we compared language and folding models</h2>
  <p>Both groups received the same antibody and antigen sequences. LLMs had no web search, sample identifiers, assay outcomes or dissociation constants. We asked for an integer score from 0 to 100. On AbGround, scores above 50 predicted binding, scores below 50 predicted no binding and 50 meant undecided. Undecided calls earned no credit for accuracy.</p>
  <p>In pairwise comparisons, ties earned half a win. Grok 4.7 gave both antibodies 50 points every time. Astra did the same in 569 of 570 comparisons. A model could therefore score 50% without once making a choice. For the patent lists of 50, a binder had to finish first outright. In the blind screen we split the remaining places equally at a tie. If four candidates tie for tenth and only one binds, the last slot contributes 0.25 expected hits.</p>
  <p>Folding models predicted a three-dimensional complex. We ranked those predictions by interface confidence using ipSAE. Holding the complexes fixed and switching to native ipTM moved Protenix from zero to three expected hits in ten and AlphaFold 3 from two to 3.75. These comparisons use the same library. A scoring rule chosen after seeing the outcomes still needs an independent test.</p>
  <details>
    <summary>Affinity, average precision and random baselines</summary>
    <p>The highest Spearman correlations with measured pK<sub>D</sub> were 0.077 for LLMs and 0.059 for folding models. Even within the same patent assay and antigen construct, the best models in each group ordered 53.2% and 57.5% of pairs correctly.</p>
    <p>We calculated PR-AUC as average precision (AP). Seven retest targets had both positive and negative outcomes. Hunyuan Hy4 averaged 66.9% AP across the seven, and AlphaFold 3 averaged 68.1%. Assigning a constant score yields 53.8%. Randomly ordering candidates gives an expected 65.7%. Ties admit a group together, while a random ordering admits one candidate at a time and can give an early binder high precision.</p>
  </details>

  <h3>What I’d test next</h3>
  <p>The blind screens covered two targets, and only IL-7Rα had any binders. The antibody format and the source of negatives changed between the patent and blind tests. We also don’t know which individual sequences the LLMs saw in training. With ten slots for a new library, I’d start with a folding model’s shortlist. I’d then give an LLM access to the structural predictions and ask whether, with the same ten slots, it can recover binders the folding model would miss.</p>
  <p class="source-note">The charts and tables use the <a href="https://arxiv.org/html/2612.21346v1">v1 manuscript and Tables S10, S14, S15, S17, S32 and S33</a>, checked against the <a href="https://github.com/SpiriteinTech/BaGround">released results</a>. Where the arXiv abstract page differs, the affinity count, top-ten yield and majority false-positive count follow the full paper. Charts are adapted from the authors’ data under <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>.</p>
</section>
