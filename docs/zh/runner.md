# 运行一次评测

执行一个离线 episode，从报告确认动作、任务结果和清理状态。

[![运行一次评测](assets/chapter-4.svg)](assets/chapter-4.svg)

读图，从左到右按每一行追踪。[查看原尺寸](assets/chapter-4.svg)

<details><summary>图中文字</summary><ul><li>评测输入 → 数据集任务 → 场景与指令 → 运行记录</li><li>评测输出 → 轨迹与真值 → 评测器 → 报告与清理</li></ul></details>



## 评测 Runner {#runner}


需要重复执行 episode 并对轨迹评分时，从 Runner 入手。先用确定性的离线示例验证接入。

### 跑一个 episode {#runner-1}

{{sample:runner}}

使用新的空目录。脚本模型在内存环境请求一次 10° 转向。报告应有 `success=true`、`actions=1`、`request_count=2`、`scene_closed=true`。这些字段用于检查接入流程。

### 转向数据集复现 {#runner-2}

Case adapter 准备任务与初始状态，场景准备器布置和清理环境，评测器对冻结轨迹评分。评分真值不能进入模型输入。论文评测使用固定版本和数据集指南：[AerialVLN-S](reproduction/aerialvln.md)、[TravelUAV](reproduction/traveluav.md)、[UAV-Flow](reproduction/uav-flow.md)。


[论文实验：版本、环境与完整评测](reproduction/index.md)
