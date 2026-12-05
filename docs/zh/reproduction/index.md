# 开始复现

本指南对应 AeroPilot 私有代码仓库中 `paper-test` 的固定提交，需要拥有该仓库的访问权限。先完成环境和数据预检，再启动一个 episode，最后扩大到论文设置。

## 获取固定版本 {#version}

在存放代码的父目录执行。使用独立目录和 Conda 环境，后面的实验命令都在 `aeropilot-paper` 根目录执行。

```powershell
git clone --branch paper-test --single-branch https://github.com/LZ6years/AeroPilot.git aeropilot-paper
cd aeropilot-paper
git checkout --detach a194656862069e25d4328fc530d7bdde9bef6dec
git rev-parse HEAD
```

输出必须是 `a194656862069e25d4328fc530d7bdde9bef6dec`。该版本安装的控制台名称为 `flyagent`；本文评测命令使用该提交实际包含的 Python 模块。主分支的 Web 配置和 `aeropilot plugins` 使用指南见日常文档。

## 论文实验需要哪些额外资源？ {#resources}

| 任务 / Task | 数据与外部资源 / Data and external assets | 论文设置 / Paper setting |
|---|---|---|
| [AerialVLN-S](aerialvln.md) | AerialVLN-S 划分 JSON 与 AirVLN AirSim 场景 | 验证集 Seen / Unseen |
| [TravelUAV](traveluav.md) | 官方轨迹、划分元数据、目标出生区域与 AirSim 场景 | Test Seen 的完整、简单、困难组；仅前视 RGB |
| [UAV-Flow](uav-flow.md) | UAV-Flow-Eval 任务 JSON、UnrealZoo Collection 与 UnrealCV | 固定 / 开放指令，各 273 例；人工成功率 |

CityEnviron 首飞只能检查日常飞行链路。论文任务还需上表对应场景、原始任务及地图映射。模型服务需支持图像与工具调用；论文声明模型为 `gpt-6.1-sol`、medium effort。服务可用性和具体模型快照需要自行记录。

## 按这个顺序操作 {#steps}

1. [重建实验环境](environment.md)：分清客户端、场景主机和模型服务，安装并检查依赖。
2. 进入对应数据集指南，复制示例，修改个人路径，验证样本选择和地图关联。
3. 检查场景与首帧，再执行一个 episode，查看记录和评分。
4. 显式解除 quick 示例的数量限制，执行对应论文设置，保存选择清单。
5. [汇总论文结果](results.md)：核对分母、距离定义、重试及未完成样本，再对照表 1–5。

## 验证范围与已知差异 {#verification}

文档会分别记录代码与配置检查、数据预检、真实单例飞行和全量评测。当前公开提交的依赖文件含版本范围；历史环境也有与文件约束不同的已安装版本。详见环境页的来源表。预检成功后仍需确认场景观测和实际运行结果。

论文表中的组件消融和视觉预算使用固定子集。结果页提供已找到的公开可分享案例清单及尚待核对的配置；不要重新随机抽样后宣称是同一组实验。

## 本轮离线验证 {#validation-record}

2026-11-04 在固定提交的独立源码导出中验证：AerialVLN-S 两个完整划分（333 / 531）、TravelUAV Test Seen（1418）通过数据预检；UAV-Flow Fixed / Open 各加载 273 例，ID 一致且两种指令字段齐全。客户端使用本机 flyagent Conda 解释器。本轮没有发起模型调用或真实模拟器飞行。
