# 重建实验环境

先完成[固定版本检出](index.md#version)。本页配置运行 Agent 的客户端、模拟器主机和模型服务。

## 三个组件放在哪里 {#roles}

| 组件 / Component | 职责 / Responsibility | 检查 / Check |
|---|---|---|
| Agent 客户端 | Python 评测器、模型请求、执行记录和指标 | Python 3.10、依赖导入和样本选择 |
| 模拟器主机 | UE 场景程序以及 AirSim 或 UnrealCV 接口 | 进程、控制端口、车辆 / 相机和当前 RGB |
| 模型服务 | 图像理解与工具调用 | 服务地址、协议、模型 ID、响应与公开工具调用 |

客户端与场景可以在同一台 Windows 机器；Linux 场景可通过地图中的 SSH 配置连接。Node.js 和 Web 构建属于主分支工作台，本论文版本的评测入口不依赖它们。GPU 场景渲染与 Python 中的 CUDA 感知是两项独立检查。

## 安装客户端 {#install}

在固定版本根目录的 Conda PowerShell 执行。激活后用 `python` 确保依赖进入当前环境。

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

AirSim 的构建元数据依赖 NumPy 和 msgpackrpc，所以按上述顺序安装。Linux 场景的系统库和显示环境按上游场景说明准备；它们应先能独立启动，再交给评测器受管运行。

## 目录与个人配置 {#layout}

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

数据和场景可位于仓库外，JSON 中填实际绝对路径。地图 JSON 不会自动展开 PowerShell 变量；从变量复制路径时应写入展开后的字符串。`*.local` 和 `.env` 已被论文版本忽略。远端输出根需显式填成数据盘上的绝对路径；原作者主机的 DATADIR 为 `/home/Newdisk/wangzequan`，其他机器替换成自己的数据目录。

## 配置模型与历史上下文 {#model}

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
Copy-Item configs/context.json paper-context.local
```

编辑文件中的下列字段。Key 只写入自己的 `.env`。

| 字段 | 示例 / Example | 作用 / Meaning |
|---|---|---|
| FLYAGENT_MODEL_NAME | gpt-6.1-sol | 服务商的模型 ID |
| FLYAGENT_MODEL_BASE_URL | https://your-provider.example/v1 | 模型服务地址 |
| FLYAGENT_MODEL_API_KEY | private | 私有认证凭据 |
| FLYAGENT_MODEL_API_PROTOCOL | chat_completions | 通信协议，须与服务支持的协议一致 |
| FLYAGENT_MODEL_REASONING_EFFORT | medium | 论文要求的推理设置；需确认服务商接受此字段 |
| FLYAGENT_MODEL_STREAM | true | 请求流式响应 |
| history_projection.compression.keep_recent_decision_windows | 4 | 保留的最近完整交互窗口数 |
| history_projection.media.max_request_images | 30 | 论文中的共享图像预算 B |
| history_projection.media.keep_recent_observations | 3 | 优先保留的非当前观测数 |
| history_projection.media.pin_instruction_start / pin_current | true / true | 保留起始和当前观测证据 |

默认 `configs/context.json` 的图像预算是 20，论文主设置是 30。修改自己的 `paper-context.local`，并在各评测配置添加 `"context_config_path": "paper-context.local"`，然后检查运行冻结的有效配置。

论文共享技能使用知识、像素测深和地点记忆。固定版本的默认插件文件启用了视觉 grounding；在这个独立论文 checkout 中选择已提供的 pixel-map 预设：

```powershell
if (!(Test-Path plugins-before-paper.local)) { Copy-Item configs/plugins.json plugins-before-paper.local }
Copy-Item configs/plugins.pixel_map.json configs/plugins.json
```

该操作改变本论文工作副本的默认插件选择。保留备份及修改记录；后续 runner 读取 configs/plugins.json。核对其中 knowledge.uav_flight、capabilities.pixel_depth、capabilities.place_memory 的启用状态和地图上下文，再检查各 run 冻结的配置。

## 历史环境记录及缺口 {#provenance}

| 项目 / Item | 已找到的记录 / Recovered evidence | 范围 / Scope |
|---|---|---|
| Model in the paper | gpt-6.1-sol, medium | Paper `4.1 |
| UAV-Flow sample model config | gpt-6.1-sol; chat_completions; stream=true; timeout=90 s; reasoning_effort empty | Sample effective_model_config.json; requested effort was not recorded there |
| Torch / CUDA | 2.6.0+cu126 / 12.6; cuda_available=true | Historical UAV-Flow environment record |
| Installed packages | openai 3.24.0; numpy 2.2.6; pillow 12.2.0; transformers 5.13.0 | Historical record, not a complete environment lock |
| Public requirement constraints | numpy==1.24.4; Pillow>=10,<11 | Pinned requirements.txt; differs from the historical installation |
| Exact UE asset checksums / provider model snapshot | Not recovered for every experiment | Record downloaded files and provider revision before execution |

上表的包版本是历史观测。当前安装命令遵循公开提交的依赖约束，尚未在全新环境证明与历史环境逐包等价。[来源与案例清单](assets/provenance.json)只包含选取的非敏感字段。

## 保存本次环境 {#record}

```powershell
New-Item -ItemType Directory -Force outputs/paper | Out-Null
python -m pip freeze > outputs/paper/installed-packages.txt
python -c "import sys,platform; print(sys.executable); print(platform.python_version(),platform.platform())" > outputs/paper/client.txt
# If this experiment uses PyTorch/CUDA:
python -c "import sys,torch; print(sys.executable); print(torch.__version__,torch.version.cuda,torch.cuda.is_available())"
```

如果没有安装 Torch，而本次只通过远端模型 API 决策，可以先完成数据与场景检查。使用 GPU 感知实验时必须安装对应 CUDA 依赖并记录成功的 GPU 检查。
