# Context：模型每轮看到什么

对照航点读取工具与状态视图，验证任务进度怎样进入模型请求。

[![Context：模型每轮看到什么](assets/chapter-8.svg)](assets/chapter-8.svg)

读图，从左到右按每一行追踪。[查看原尺寸](assets/chapter-8.svg)

<details><summary>图中文字</summary><ul><li>主动读取 → 模型选 route.read → handler 读取进度 → 工具结果</li><li>状态视图 → Progress 快照 → route_progress → model_messages</li></ul></details>

## 同一航点的两条路径 {#compare-paths}

| 在哪一步检查 | 工具调用 | 状态视图 |
|---|---|---|
| 谁发起 | 模型或父工具主动调用 `route.read` | 任务装配代码取得 `session.snapshot()` |
| 读到什么 | 首次读取为 0，推进后子调用读取为 1 | `handler.py:state` 提供同一任务对象的 `route_progress` |
| 什么算验证成功 | `composite.child.waypoint_index` 为 1 | `model_messages[0].content` 包含 `{"route_progress":{"waypoint_index":1}}` |

**如果模型仍看不到进度**，依次检查任务对象的值、`state_views` 的键和 provider、`audiences` 是否含 `model`，最后查看上下文管道生成的消息。仅在报告中发现这个键时，回到最后一步检查实际请求。

## 图像、位姿、运动与地图 {#context}


需要让信息进入模型输入、又不希望模型先主动调用工具时，使用上下文贡献项。AgentLoop 通过已配置的上下文管道取得这些信息。

### 四类证据 {#context-1}

Image 提供视觉证据，pose 描述位置与姿态，motion 描述近期移动，map 可提供任务内的空间记忆。在模块目录检查 `context.image`、`context.pose`、`context.motion` 和地图上下文贡献项。发现模块后仍需启用；两个来源同时提供同名 map 贡献项可能冲突。

### 改动和检查 {#context-2}

先检查有效配置报告中 `type=context` 的公开名称。新任务中再查看上下文管道实际写入请求的内容。少量结构化任务进度适合用[状态视图](context.md#state-view)，按需查询传感器则用[工具](skills.md)。


## 通过状态视图提供进度 {#state-view}


读取工具按调用返回数据；状态视图让任务装配代码取得快照，无需模型先调用读取工具。用同一个航点示例对照二者。

### 声明状态视图 {#state-view-1}

在 `demos/plugin_extensions/feature/module.json` 的 `advance` 贡献项中，状态视图的键为 `route_progress`，入口为 `handler.py:state`，受众为 `model`、`report`。入口取得工具共用的任务级 Progress 对象，其快照包含 `waypoint_index`。

### 对照最终模型输入 {#state-view-2}

{{sample:statecheck}}

初次 `route.read` 返回 0；推进后子调用读到 1。`session.snapshot()` 把进度交给示例管道，`model_messages` 中出现 `{"route_progress":{"waypoint_index":1}}`。最后这一项才是状态确实进入模型上下文的证据。

### 对照声明和实际输出 {#state-view-3}

下列 JSON 是摘自 `advance` 贡献项的局部字段。把 `audiences` 设为包含 `model` 允许该视图供模型使用。是否进入请求，还取决于上下文管道如何选择和序列化视图。

~~~json
{
  "state_views": [
    {
      "key": "route_progress",
      "entrypoint": "handler.py:state",
      "audiences": [
        "model",
        "report"
      ],
      "order": 10
    }
  ]
}
~~~

### 逐项查看传感器证据 {#sensor-evidence}

| 要回答的问题 | 模块读取什么 | 在片段和请求中核对什么 |
|---|---|---|
| 模型看到了哪张图？ | 图像模块从候选帧中选择当前 RGB 和历史视觉证据 | 对照当前观测 ID、附件数量和选择角色。当前 RGB 无法加载时检查 `current_rgb_unavailable`，不能把旧帧当作当前视野。 |
| 模型知道绝对坐标吗？ | 位姿模块读取近期姿态记录，审计元数据保留完整位姿 | 对照 `latest_pose` 的审计记录和模型可用的对地净空。记录里有世界坐标，不代表请求向模型提供了这些坐标。 |
| 刚才实际移动了多少？ | 运动模块读取从指令起点和最近窗口计算的测量摘要 | 对照 `forward_m`、`right_m`、`up_m`、`yaw_delta_deg`。工具参数是请求值；判断飞行效果要看实测变化。 |
| 地点记忆来自哪里？ | 默认地图模块按地图 ID 和场景实例召回任务内记忆 | 查看 `recalled_map_memories` 和 `requires_reconfirmation`。用新观测复核需要再次确认的地点。 |
