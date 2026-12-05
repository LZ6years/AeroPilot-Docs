# 复现论文实验

**指南读 `master`，实验运行 `paper-test`。** 论文分支保留历史实验的代码、插件、配置示例与测试。要使用日常飞行工作台，请参阅[Windows 首飞](../getting-started/windows-cli.md)。

## 获取已验证版本

在希望存放实验代码的父目录执行。最后一条命令应显示下方固定的完整提交号。

```powershell
git clone --branch paper-test --single-branch https://github.com/LZ6years/AeroPilot.git aeropilot-paper
cd aeropilot-paper
git checkout --detach a194656862069e25d4328fc530d7bdde9bef6dec
git rev-parse HEAD
```

## 安装环境

在已初始化 Conda 的 PowerShell 中，从实验仓库根目录执行：

```powershell
conda create -n aeropilot-paper python=3.10 pip -y
conda activate aeropilot-paper
python -m pip install -r requirements.txt -r requirements-eval.txt
python -m pip install --no-build-isolation -r requirements-airsim.txt
python -m pip install -e .
Copy-Item .env.example .env
```

在自己的 `.env` 填写模型端点、模型名称和 Key。数据、仿真器、场景和模型权重需另外准备。使用 GPU 感知、评判器或并行 campaign 时还需配置对应依赖、设备和权重；记录实际解释器、Torch 版本、CUDA 版本与可用性。SSH 示例使用占位地址。将评测与地图配置复制为本机文件，替换数据目录、SSH 用户、密钥路径、场景可执行程序、GPU 标识和输出目录。

## 选择数据集

| 任务 | 数据与指标 | 论文分支本次核验 |
|---|---|---|
| [AerialVLN-S](aerialvln.md) | seen/unseen 路线；success、oracle success、nDTW | val_seen、low 难度选取 1 个样本，通过离线验证 |
| [TravelUAV](traveluav.md) | seen、unseen map、unseen object；目标距离与成功率 | test_seen、easy 难度选取 1 个样本，通过离线验证 |
| [UAV-Flow](uav-flow.md) | 按类别或 case ID 评估动作与轨迹 | 使用本机数据和示例配置加载了 3 个案例 |

代码回归在 Windows 上通过 434 项、跳过 1 项。本次未执行全量飞行、远端仿真或 GPU 性能复测。每次正式运行请保存提交号、数据指纹、模型与协议、选择清单、配置和指标输出。论文正式引文及最终表号待作者补充。
