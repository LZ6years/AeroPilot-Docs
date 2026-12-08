<p align="center">
  <img src="docs/assets/brand/aeropilot-transparent.png" width="120" height="120" alt="AeroPilot logo">
</p>

<h1 align="center">
  <a href="https://arxiv.org/pdf/2612.09613">AeroPilot: Unifying Aerial Vision-Language Navigation through Skill Composition</a>
</h1>

<p align="center">
  Shizhou Zhang<sup>1</sup> · Zequan Wang<sup>1</sup> · Yinghui Xing<sup>1</sup> · Yang Jin<sup>1</sup><br>
  Le Liu<sup>1</sup> · Di Xu<sup>2</sup> · Peng Wang<sup>1</sup>
</p>

<p align="center">
  <sup>1</sup> Northwestern Polytechnical University<br>
  <sup>2</sup> Huawei Technologies Ltd.
</p>

<p align="center">
  <a href="https://arxiv.org/pdf/2612.09613">Paper</a> ·
  <a href="https://lz6years.github.io/AeroPilot-Docs/">Website</a> ·
  <a href="https://lz6years.github.io/AeroPilot-Docs/docs/en/">Docs (EN)</a> / <a href="https://lz6years.github.io/AeroPilot-Docs/docs/zh/">中文</a> ·
  <a href="https://github.com/LZ6years/AeroPilot">Code</a>
</p>

## News

- **2026-12-06** — Our paper is now available on [arXiv](https://arxiv.org/abs/2612.09613).
- **2026-12** — The [project website](https://lz6years.github.io/AeroPilot-Docs/) is live, with complete demonstrations, nine recorded flight replays, paper results and bilingual documentation.

## Introduction

AeroPilot is a unified agent framework for aerial vision-language navigation. A multimodal model composes shared knowledge, perception, flight and progress-control skills using a chronological history of observations, tool calls and execution feedback. The same mechanism supports motion instructions, route following and goal search across UAV-Flow, AerialVLN-S and TravelUAV without task-specific training.

[![AeroPilot framework: interaction history, shared skills and execution feedback](website/media/framework.png)](https://lz6years.github.io/AeroPilot-Docs/#method)

Explore the [framework](https://lz6years.github.io/AeroPilot-Docs/#method), [experimental results](https://lz6years.github.io/AeroPilot-Docs/#results) and [paper case studies](https://lz6years.github.io/AeroPilot-Docs/#case-studies) on the project website. The application code repository currently requires access permission.

## Demonstrations

Each GIF shows about 20 seconds of highlights. Click an animation or its link to watch the complete silent video.

### UAV-Flow · Clarify, then approach

[![UAV-Flow highlights](website/media/demos/uav-flow.gif)](https://lz6years.github.io/AeroPilot-Docs/?demo=uav-flow#demos)

AeroPilot asks for clarification, follows your choice, and approaches the intended umbrella. [Watch full video · 34.5 s](https://lz6years.github.io/AeroPilot-Docs/?demo=uav-flow#demos)

<details>
<summary>More demonstrations · AerialVLN-S and TravelUAV</summary>

### AerialVLN-S · Follow a multi-landmark route

[![AerialVLN-S highlights](website/media/demos/aerial-vln-s.gif)](https://lz6years.github.io/AeroPilot-Docs/?demo=aerial-vln-s#demos)

AeroPilot follows a multi-landmark route, adjusts its viewpoint near cables, and reaches the blue gate. [Watch full video · 50.3 s](https://lz6years.github.io/AeroPilot-Docs/?demo=aerial-vln-s#demos)

### TravelUAV · Find the blue motorcycle

[![TravelUAV highlights](website/media/demos/traveluav.gif)](https://lz6years.github.io/AeroPilot-Docs/?demo=traveluav#demos)

AeroPilot searches the city from a target description and confirms the blue motorcycle. [Watch full video · 112.2 s](https://lz6years.github.io/AeroPilot-Docs/?demo=traveluav#demos)

</details>

Scene footage is an HD replay of recorded trajectories. Phone traces come from the recorded runs.

## Citation

If you find AeroPilot useful in your research, please cite:

```bibtex
@misc{zhang2026aeropilotunifyingaerialvisionlanguage,
      title={AeroPilot: Unifying Aerial Vision-Language Navigation through Skill Composition},
      author={Shizhou Zhang and Zequan Wang and Yinghui Xing and Yang Jin and Le Liu and Di Xu and Peng Wang},
      year={2026},
      eprint={2612.09613},
      archivePrefix={arXiv},
      primaryClass={cs.RO},
      url={https://arxiv.org/abs/2612.09613},
}
```
