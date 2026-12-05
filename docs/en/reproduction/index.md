# Start reproducing

This guide targets the pinned paper source in the private AeroPilot repository. A GitHub account with access to that repository is required. Prepare the environment and validate data, run one episode, then expand to the paper setting.

## Get the pinned source {#version}

Run from the parent directory where you keep checkouts. Use a separate checkout and Conda environment. All experiment commands below run at the aeropilot-paper root.

```powershell
git clone --branch paper-test --single-branch https://github.com/LZ6years/AeroPilot.git aeropilot-paper
cd aeropilot-paper
git checkout --detach a194656862069e25d4328fc530d7bdde9bef6dec
git rev-parse HEAD
```

HEAD must be a194656862069e25d4328fc530d7bdde9bef6dec. Its installed console command is flyagent. The evaluation commands here use Python modules present in that commit. Use the daily-use documentation for the main branch's Web configuration and aeropilot plugins commands.

## Which extra resources do the experiments need? {#resources}

| 任务 / Task | 数据与外部资源 / Data and external assets | 论文设置 / Paper setting |
|---|---|---|
| [AerialVLN-S](aerialvln.md) | AerialVLN-S split JSON + AirVLN AirSim scenes | Validation Seen / Unseen |
| [TravelUAV](traveluav.md) | Official trajectories, split metadata, spawn areas, AirSim scenes | Test Seen: Full / Easy / Hard; front-view RGB |
| [UAV-Flow](uav-flow.md) | UAV-Flow-Eval task JSON + UnrealZoo Collection + UnrealCV | Fixed / Open, 273 cases each, human SR |

CityEnviron quickstart checks the daily flight path. Paper tasks additionally require their scenes, original tasks and map mappings. The model endpoint must support images and tool calls. The paper specifies gpt-6.1-sol with medium effort; record provider availability and the exact model revision used.

## Follow this order {#steps}

1. [Rebuild the environment](environment.md): identify the client, simulator host and model service; install and inspect dependencies.
2. Open the dataset guide, copy its templates, edit private paths and validate selection and map coverage.
3. Check the scene and first image, run one episode and inspect its trace and score.
4. Explicitly clear quick-example limits, run the paper setting and retain the selected case list.
5. [Reconcile the results](results.md): verify denominators, distance definitions, retries and unfinished cases before comparing Tables 1–5.

## Verification and known differences {#verification}

Validation is recorded separately for code/config checks, data preparation, a live episode and full evaluation. The public dependency files include ranges, and historical installed packages differ from some constraints. See the environment provenance table. After preflight, confirm actual observations and execution outcomes.

Component ablations and visual budgets use fixed cohorts. The results page provides recovered shareable case lists and identifies configuration gaps. A new random sample is a different experiment.

## Offline validation in this revision {#validation-record}

On 2026-11-04 an isolated export of the pinned commit passed data validation for both complete AerialVLN-S splits (333 / 531) and TravelUAV Test Seen (1,418). The UAV-Flow loader returned 273 cases per variant with matching IDs and both instruction fields present. Checks used the local flyagent Conda interpreter. No model calls or live simulator flights were performed.
