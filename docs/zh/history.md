# 交互历史与运行检查

沿遮阳伞飞行 D02–D04，把调用与回执配对，再查哪些证据真的进入了下一次请求。

[![交互历史与运行检查](assets/chapter-6.svg)](assets/chapter-6.svg)

读图，从左到右按每一行追踪。[查看原尺寸](assets/chapter-6.svg)

<details><summary>图中文字</summary><ul><li>当时所见 → obs_0001 → obs_0001 → obs_0002</li><li>模型请求 → 测深 (41,148) → 左移 1.5 s → 左转 55°</li><li>执行回执 → 6.2 m → 位置已更新 → 航向已更新</li><li>下轮证据 → 沿视线距离 → 新视点 → 检查左侧空隙</li></ul></details>

## 实录：从测距到改变视角 {#umbrella}

以下摘自同一遮阳伞 episode。按决策编号从左到右读图，按行区分工具请求、返回值和下一轮证据。

Run ID: `uav_flow_2025-05-12_21-48-46_attempt1_20261019_225000_d71940`

### D02 · skill.pixel_depth.measure_pixel_depth {#d02}

I’ll check the umbrella’s range to judge how far to move toward the left-side passage.

~~~json
{
  "assistant_turn": "turn_0006",
  "observation_id": "obs_0001",
  "tool_call_id": "call_Kd6VL7soahrZPCECAyEtyGTF",
  "tool_name": "skill.pixel_depth.measure_pixel_depth",
  "args": {
    "observation_id": "obs_0001",
    "pixel_x": 41,
    "pixel_y": 148
  },
  "tool_result": {
    "event_id": "turn_0007",
    "tool_call_id": "call_Kd6VL7soahrZPCECAyEtyGTF",
    "message": "CURRENT observation obs_0001: Selected pixel (41, 148) depth: 6.2 m (ray_range)."
  }
}
~~~

### D03 · uav.move_body {#d03}

The canopy is about six metres away. I’ll first shift left to get a clearer view of the space beside it.

~~~json
{
  "assistant_turn": "turn_0008",
  "observation_id": "obs_0001",
  "tool_call_id": "call_hFDdZaG8CoTdY4V2gxxxFoGx",
  "tool_name": "uav.move_body",
  "args": {
    "duration": 1.5,
    "vx": 0,
    "vy": -1,
    "vz": 0
  },
  "tool_result": {
    "event_id": "turn_0009",
    "tool_call_id": "call_hFDdZaG8CoTdY4V2gxxxFoGx",
    "message": "UnrealCV location updated"
  }
}
~~~

### D04 · uav.turn_relative {#d04}

I’ll turn left to inspect the gap between the umbrella and the storefronts.

~~~json
{
  "assistant_turn": "turn_0011",
  "observation_id": "obs_0002",
  "tool_call_id": "call_3hrusmxXStTCxcoDVe2l3Dia",
  "tool_name": "uav.turn_relative",
  "args": {
    "yaw_deg": -55
  },
  "tool_result": {
    "event_id": "turn_0012",
    "tool_call_id": "call_3hrusmxXStTCxcoDVe2l3Dia",
    "message": "UnrealCV yaw updated"
  }
}
~~~

<div class="obs-pair"><figure><img src="../assets/obs_0001.png" alt="obs_0001"><figcaption>obs_0001 · D02 / D03</figcaption></figure><figure><img src="../assets/obs_0002.png" alt="obs_0002"><figcaption>obs_0002 · D04</figcaption></figure></div>

### 自己核对 D03 → D04 {#verify-history}

1. 在 `memory/agent_transcript.jsonl` 搜索 D03 的 `tool_call_id`。会找到同一调用的请求和位置更新回执。回执说明位置更新，实际视野见下一张图。
2. 打开该 run 的 `debug/tool_loop/<任务键>/decision_0004.json`，检查 `checkpoint_observation_id` 和 `model_rounds[0].request.messages`。本次保存的消息中能查到 D03 调用 ID、`UnrealCV location updated`、`6.2 m` 和 `obs_0002`。
3. 对照 D04 的公开 intent 和参数：模型请求左转以检查空隙。若在别的 run 只找到了 transcript，能确认的是调用顺序；模型实际收到的片段仍需从请求核实。

## 关联观测、调用与结果 {#history}


当模型改变判断时，先找这轮所用的观测和上一条回执。模型接收经过选择的上下文；运行目录保存记录的事件。

### 用标识串起事件 {#history-1}

在 `memory/agent_transcript.jsonl` 中找到 `assistant_turn`。先找之前的状态检查点和观测 ID，再按同一个工具调用 ID 找 `tool_result`。物理动作对照 `memory/actions.jsonl`，新观测对照 `memory/observations.jsonl`。多次调用可能引用同一张图。

### 较早证据如何继续起作用？ {#history-2}

在启用的上下文策略下，早期交互可被压缩，近期记录和选中的视觉证据按预算保留。调用与结果的对应关系很重要。怀疑模型漏看证据时，对照原始记录和实际请求，再检查[上下文策略](policies.md)。


## 按 run ID 检查飞行 {#inspect-run}


用户看到“动作成功”但任务未达成时，从这页入手。对话、场景会话和 run 是不同的标识。

### 找到冻结配置 {#inspect-run-1}

从终端或工作台取得 run ID，到 `.operator/workbench/runs/<run_id>/`。将 `config/maps.json`、`config/map_revision.json`、`operator/configuration.json` 与预期地图和模块版本核对。修改当前默认项后，旧运行仍使用当时的冻结输入。

### 检查动作证据 {#inspect-run-2}

沿[交互历史](history.md)找到指令、公开意图、请求参数和回执，检查动作前后的位姿或像素。工具未加载、参数被拒、设备接受命令、目标真正达到，分别需要不同的排查步骤。

## 存储与永久删除 {#storage}

打开「设置 → 数据与存储」，查看工作台根目录、配置、状态数据库、受管导入副本和服务日志的位置。统计时间表示最近一次完成目录扫描的时间。

确认后执行永久删除。删除对话会移除消息及关联，独立运行文件保留；删除运行只清理有工作台创建记录的文件，外部来源目录保留；删除模型或地图会移除保存的配置，历史任务快照保留。活动会话、默认项和其他仍在使用的引用会阻止删除，按错误提示处理后再重试。

升级时，旧回收站条目按相同保护规则迁移。逐项结果写入 `.operator/workbench/state/deletion-migration.json`。查看阻塞条目，处理相关引用后重新启动，尚未完成的条目会重试。新界面不再提供恢复或撤销删除。
