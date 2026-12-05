# Rebuild the experiment environment

First [check out the pinned source](index.md#version). This page configures the agent client, simulator host and model endpoint.

## Where the three components run {#roles}

| 组件 / Component | 职责 / Responsibility | 检查 / Check |
|---|---|---|
| Agent client | Python runner, model requests, trace and metrics | Python 3.10; imports and selected cases |
| Simulator host | UE scene executable, AirSim or UnrealCV | Process, control endpoint, vehicle/camera, current RGB |
| Model service | Image understanding and tool calls | Base URL, protocol, model ID, response and public tool call |

The client and scene can share a Windows host. Linux scenes can use the map's SSH configuration. Node.js and the Web build belong to the main-branch workbench; paper runners do not require them. GPU scene rendering and CUDA perception in Python require separate checks.

## Install the client {#install}

Run in a Conda-enabled PowerShell at the pinned checkout root. After activation, python refers to this environment.

```powershell
conda create -n aeropilot-paper python=3.10 pip -y
conda activate aeropilot-paper
python -m pip install -r requirements.txt -r requirements-eval.txt
python -m pip install --no-build-isolation -r requirements-airsim.txt
python -m pip install -e .
python -m pip check
python -c "import sys,openai,numpy,airsim,unrealcv; print(sys.executable); print(openai.__version__,numpy.__version__)"
flyagent --help
```

AirSim build metadata needs NumPy and msgpackrpc, hence the installation order. Follow upstream scene instructions for Linux system libraries and display setup. Confirm the packaged scene launches independently before managed evaluation.

## Directories and private configuration {#layout}

```text
aeropilot-paper/
  .env                         # private model credentials
  aerial-eval.local             # personal evaluation profile
  aerial-maps.local             # personal map catalog
  travel-eval.local
  travel-maps.local
  flow-fixed.local
  flow-open.local
  flow-maps.local
  paper-context.local
  .external_refs/               # optional dataset checkout location
  outputs/paper/               # local runs and evaluation reports
```

Data and scenes may live outside the checkout; write their absolute paths into JSON. PowerShell variables are not automatically expanded inside JSON. The pinned version ignores *.local and .env. Explicitly use an absolute data-disk path for remote outputs. The author's DATADIR was /home/Newdisk/wangzequan; use your own data root on another host.

## Configure the model and history {#model}

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
Copy-Item configs/context.json paper-context.local
```

Edit the following fields. Keep the key in your private .env.

| Field | 示例 / Example | 作用 / Meaning |
|---|---|---|
| FLYAGENT_MODEL_NAME | gpt-6.1-sol | Provider model ID |
| FLYAGENT_MODEL_BASE_URL | https://your-provider.example/v1 | Provider endpoint |
| FLYAGENT_MODEL_API_KEY | private | Authentication secret |
| FLYAGENT_MODEL_API_PROTOCOL | chat_completions | Wire protocol; use a supported provider setting |
| FLYAGENT_MODEL_REASONING_EFFORT | medium | Paper's requested reasoning setting; confirm provider accepts it |
| FLYAGENT_MODEL_STREAM | true | Request streamed responses |
| history_projection.compression.keep_recent_decision_windows | 4 | Recent complete interaction windows |
| history_projection.media.max_request_images | 30 | Shared image budget B in the paper |
| history_projection.media.keep_recent_observations | 3 | Recent non-current observations prioritized |
| history_projection.media.pin_instruction_start / pin_current | true / true | Retain initial/current evidence |

The shipped context.json has an image budget of 20; the paper's main setting is 30. Edit paper-context.local and add "context_config_path": "paper-context.local" to each evaluation config, then inspect the effective frozen configuration.

The paper's shared skills include knowledge, pixel depth and place memory. The pinned default plugin file enables visual grounding. In this dedicated paper checkout, select the supplied pixel-map preset:

```powershell
if (!(Test-Path plugins-before-paper.local)) { Copy-Item configs/plugins.json plugins-before-paper.local }
Copy-Item configs/plugins.pixel_map.json configs/plugins.json
```

This changes the default plugin selection in the paper working copy. Retain the backup and working diff; runners read configs/plugins.json. Verify enabled knowledge.uav_flight, capabilities.pixel_depth, capabilities.place_memory and the map context, then inspect the frozen configuration for each run.

## Historical environment and remaining gaps {#provenance}

| 项目 / Item | 已找到的记录 / Recovered evidence | 范围 / Scope |
|---|---|---|
| Model in the paper | gpt-6.1-sol, medium | Paper `4.1 |
| UAV-Flow sample model config | gpt-6.1-sol; chat_completions; stream=true; timeout=90 s; reasoning_effort empty | Sample effective_model_config.json; requested effort was not recorded there |
| Torch / CUDA | 2.6.0+cu126 / 12.6; cuda_available=true | Historical UAV-Flow environment record |
| Installed packages | openai 3.24.0; numpy 2.2.6; pillow 12.2.0; transformers 5.13.0 | Historical record, not a complete environment lock |
| Public requirement constraints | numpy==1.24.4; Pillow>=10,<11 | Pinned requirements.txt; differs from the historical installation |
| Exact UE asset checksums / provider model snapshot | Not recovered for every experiment | Record downloaded files and provider revision before execution |

Installed versions above are historical observations. The installation recipe follows the public dependency constraints; equivalence to the historical installation has not been established in a fresh environment. The [provenance record](assets/provenance.json) contains selected non-sensitive fields only.

## Record the environment you actually run {#record}

```powershell
New-Item -ItemType Directory -Force outputs/paper | Out-Null
python -m pip freeze > outputs/paper/installed-packages.txt
python -c "import sys,platform; print(sys.executable); print(platform.python_version(),platform.platform())" > outputs/paper/client.txt
# If this experiment uses PyTorch/CUDA:
python -c "import sys,torch; print(sys.executable); print(torch.__version__,torch.version.cuda,torch.cuda.is_available())"
```

If Torch is absent and decisions use a remote model API, proceed with data and scene checks. GPU perception experiments additionally need the matching CUDA dependencies and a successful recorded GPU probe.
