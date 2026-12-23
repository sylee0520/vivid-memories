<div align="center">

# Vivid Memories

**Fine-Grained Trajectory Memory for On-Policy Agent Self-Distillation**

**ICLR 2027** · Seongyun Lee (KAIST AI) · Minju Seo (LG AI Research)

[Project page](https://sylee0520.github.io/vivid-memories/) · [Paper (PDF)](https://sylee0520.github.io/vivid-memories/paper.pdf) · [Figures (PDF)](https://sylee0520.github.io/vivid-memories/figures.pdf) · [Interactive demo](https://sylee0520.github.io/vivid-memories/#method) · [BibTeX](#citation)

</div>

An agent finds a birthday on April 15, sets a reminder for April 9, then catches its mistake and moves the reminder to April 8. **Which actions should it repeat?** A single reward for the whole attempt cannot distinguish the correct lookup, the date error, and the repair.

VIVID keeps the agent’s own decisions in context and uses them twice during training. The trained policy runs **without a memory store, retrieval, or a judge** at evaluation.

<p align="center">
  <img src="./Figure1.png" width="780" alt="VIVID retrieves successful and failed examples, samples four attempts, and labels the lookup, date error, and repair separately. Annotated turns scale the current advantage and enter memory at the next step.">
</p>

## How it works

1. **Retrieve before acting.** Match the current history to earlier turns. When available, retrieve four examples from successful trajectories and four from failed or partial attempts. Keep the original actions and observations so the agent can compare details such as API arguments.
2. **Annotate after the rollout.** An offline judge sees the completed attempt and assigns each turn an outcome label, a score, and a short explanation. A useful step can appear in a failed attempt.
3. **Scale the update.** The label, the absolute judge score, and the diversity of sibling actions determine a nonnegative weight for each turn. It scales the GRPO advantage without reversing its sign. New turns become retrievable at the next training step.

This choice has a limitation. An error in an above-average attempt can still receive positive credit. [Try the weighting calculator](https://sylee0520.github.io/vivid-memories/#method) to see how the same error behaves under different rollout advantages.

## Results

Mean pass@1 (%) across AppWorld, ALFWorld, and Sokoban. Each benchmark gets equal weight. All methods use greedy decoding without retrieval. Gains are percentage points over our Skill-SD reimplementation.

| Backbone | Vanilla GRPO | Skill-SD | VIVID | Gain |
| :-- | --: | --: | --: | --: |
| Qwen3-1.7B | 37.3 | 49.0 | **56.5** | +7.5 |
| Qwen3-4B | 52.5 | 64.1 | **72.0** | +7.9 |
| Llama-3.1-8B | 55.7 | 67.0 | **74.7** | +7.7 |

[Compare individual benchmarks](https://sylee0520.github.io/vivid-memories/#results) · [See all six methods in Table 1](https://sylee0520.github.io/vivid-memories/paper.pdf#page=6)

### What mattered on Qwen3-4B?

- **Keep failures.** Replacing four of eight successful examples with turns from failed attempts raised mean pass@1 from 66.7% to 72.0%. Six successes and two failures reached 71.0%, so the exact split appears less important than including both outcomes.
- **Preserve the original turn.** Replacing raw trajectories with summaries reduced pass@1 to 65.0%. A summary can omit the exact argument that made a tool call fail.
- **Use both training signals.** Retrieval alone reached 68.8% and weighting alone reached 67.5%. Combining them reached 72.0%. These comparisons change overlapping parts of the method, so the gains do not add up.

[Explore the ablations and training costs](https://sylee0520.github.io/vivid-memories/#analysis)

## Repository contents

This repository hosts the project website, paper, and figures. Training code, model checkpoints, and experiment logs are not included.

To preview the website locally, run the following from the repository root and open [localhost:8000](http://localhost:8000/).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## Citation

```bibtex
@inproceedings{lee2027vivid,
  title = {{Vivid Memories}: Fine-Grained Trajectory Memory for On-Policy Agent Self-Distillation},
  author = {Lee, Seongyun and Seo, Minju},
  booktitle = {International Conference on Learning Representations},
  year = {2027}
}
```
