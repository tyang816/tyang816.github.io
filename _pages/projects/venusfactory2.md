---
permalink: /blogs/venusfactory2/
title: "Self-evolving AI agents for protein discovery and directed evolution"
layout: venus-study
project: venusfactory2
section: overview
lang: en
alt_url: /zh/blogs/venusfactory2/
description: "VenusFactory2 scored 78.8 on the project tier of VenusAgentEval. Compare 12 systems across 148 prompts and see how pairwise judging shapes the result."
keywords: ["VenusFactory2","VenusAgentEval","AI agents","protein discovery","directed evolution"]
redirect_from:
- /projects/venusfactory2/
- /pub/venusfactory2/
- /project/venusfactory2/
---

<section class="post-lede" id="overview">
  <p>VenusAgentEval has 30 project-level prompts. VenusFactory2 scored 78.8 on them. How many projects did it finish on its own?</p>
  <p>You can’t tell from that score.</p>
  <p>Imagine giving the same research question to two students. One hands back a detailed plan. The other also brings the papers they found, the code they ran and an explanation of the results. You can probably say whose case you find more convincing. Whether the project will work is a question for the lab. That distinction matters throughout this paper.</p>
</section>

{% include venus-figure.html id="stats" %}

<section class="post-section" id="agent">
  <h2>Does the lead grow as the questions get harder?</h2>
  <p>Four language models drafted 400 prompts. After an initial review, three biologists with PhDs independently assessed the remaining 200. They kept 148. The 58 Question prompts ask for a specific piece of information. The 60 Task prompts take several steps of analysis. The 30 Project prompts also ask a system to plan a study and keep track of its constraints.</p>
  {% include venus-figure.html id="agent" title="How 12 systems scored across the three tiers" note="Select a system and switch tiers to follow its rank. Each tier has its own set of prompts. Scores come from the published figure." source="Figure 1d" p=2 %}
  <p>The largest lead came on the shortest questions. VenusFactory2 scored 88.8 there, 21.7 points ahead of Gemini 3 Pro. On the Task tier, Gemini closed the gap to 3.5 points. On Project prompts, Claude 3.7 Sonnet took second place, seven points behind VenusFactory2.</p>
  <p>Try following DeepSeek-V3.1. It scored 67.2 on Task prompts and just 18.2 on Project prompts. Yet DeepSeek-Chat moved in the other direction, from 60.7 to 66.4. Since the questions changed as well, I’d want to read the actual responses before naming the step that tripped up V3.1.</p>
  <p>The nine general-purpose models answered with internet access disabled. The other two agents, ProtAgent and SciToolAgent, shared VenusFactory2’s computational tools. There’s a wrinkle in the <a href="https://arxiv.org/pdf/2603.27303v1#page=15">Methods</a>, though. It lists GPT-4o as the reasoning model for those two agents and Claude 3.7 Sonnet for VenusFactory2. To measure the contribution of the division of labor, I’d also want a comparison that holds the underlying model fixed.</p>
</section>

<section class="post-section" id="score">
  <h2>How much is a win worth?</h2>
  <p>All 12 systems answer each prompt. We compare their answers in pairs. An analyst based on GPT-4o-mini first writes down how each answer holds up on scientific accuracy, supporting evidence and logic. A separate judge uses that assessment to pick a winner.</p>
  <p>Each system faces 11 opponents. We count wins, rank the systems on that prompt and use the rank to weight each win. The system in first place gets full credit for its wins. The one in fourth gets three quarters. We then average the weighted scores across prompts in the same tier.</p>
  <div class="figure-card rank-demo" hidden>
    <label for="judge-rank">Change the rank to see the weight of a win</label>
    <input id="judge-rank" type="range" min="1" max="12" value="4" step="1">
    <output id="rank-result" for="judge-rank" aria-live="polite"></output>
    <div class="meter" aria-hidden="true"><span id="rank-meter"></span></div>
    <p class="figure-note">This example shows just the multiplier. The score for a prompt also depends on the number of wins. <a href="https://arxiv.org/pdf/2603.27303v1#page=15">Equation 4</a></p>
  </div>
  <p>Suppose all 12 answers miss a crucial piece of evidence. A judge can still rank one of them first. Conversely, several answers could be good enough and the judge would still have to choose between them. That’s why the 78.8 tells us how VenusFactory2 fared against these particular opponents. Multiplying 30 by 0.788 won’t tell us how many projects it completed.</p>
</section>

<section class="post-section" id="tools">
  <h2>What actually evolves?</h2>
  <p>In the <a href="/blogs/venusfactory/">original VenusFactory</a>, a researcher picked the tool for an analysis they had in mind. With VenusFactory2, we often encounter the problem a little earlier. Someone tells us what they want to know, and the available tools can answer only part of the question. What happens to the rest?</p>
  <p>The paper gives a concrete example. A researcher asked for an allergenicity prediction. When the system checked its tool library, that function was missing. The machine learning specialist wrote software and packaged the resulting predictor as a reusable tool. The next person with the same question would find a new option in the library. That’s what we mean by <em>self-evolving</em>. The language model handling the conversation kept its original weights.</p>
  <p>Writing software is one of four jobs. The principal investigator asks the researcher to clarify constraints. The computational biologist checks what the available tools can do. Finally, the scientific critic compares the report with the outputs and execution logs. I’m particularly interested in those logs. They give a reader a way to trace a sentence in the report back to a specific calculation.</p>
</section>

<section class="post-section" id="cases">
  <h2>What can we learn by finding a known answer?</h2>
  <p>Consider the two examples in <a href="https://arxiv.org/pdf/2603.27303v1#page=4">Figure 2</a>. In the first, the system recovered KbPETase, a previously reported enzyme that breaks down PET. Knowing the answer in advance gave us a way to check the search. Calling it a new enzyme discovery would overstate what we tested.</p>
  <p>In the second, the researchers wanted to know how several changes to a VHH antibody would behave together. The tool returned a score for each change in isolation. The agent supplied the missing analysis, and the paper compared the predictions with existing experimental data. I like this example because the initial tool ran successfully and still left half the question unanswered.</p>
  <p>Going back to those 30 Project prompts, there’s one more page I’d like to read. Pick a single prompt and put the original request, the actual outputs and the final claims side by side. Which sentence is the first one that still needs an experiment?</p>
</section>
