# 模型与一轮决策

分清端点连接与工具执行，沿一次请求追到工具回执。

[![模型与一轮决策](assets/chapter-5.svg)](assets/chapter-5.svg)

读图，从左到右按每一行追踪。[查看原尺寸](assets/chapter-5.svg)

<details><summary>图中文字</summary><ul><li>模型请求 → 指令与历史 → 上下文与工具 → 模型选调用</li><li>运行 → 名称与参数 → 校验并执行 → 回执和观测</li></ul></details>



## 接入模型 {#model}


新任务通过模型配置选择服务。先分清本机用于选配置的 ID 和服务商用于识别模型的 ID。

### 从本机文件到模型端点 {#model-1}

在 `configs/models/<id>.json` 里，`display_name` 是本机显示名，`model_name` 发给服务商，`base_url` 是 API 根地址，`api_protocol` 在 `chat_completions` 与 `responses` 中选择。飞行需要同时支持图像和工具调用。[公开模型模板](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/models/main.json)。

### 保存、选择、测试 {#model-2}

打开[模型表单](first-flight.md#workbench)，保存并设为默认，再执行 `aeropilot model test`。文本探针能检查基本连通性与凭据。失败时先核对服务商的 URL、协议、模型名、Key。本机含凭据的文件不入 Git；图像理解与工具调用另在新任务验证。


## 一轮决策 {#decision}


一次决策是任务中的一轮模型回复。多次决策可以使用同一张观测，例如先在该图测深，再决定横移。

### 哪些内容进入，哪些内容返回？ {#decision-1}

上下文策略用任务指令、当前状态和选中的历史组织模型输入。已启用工具提供名称和参数 schema。模型提出调用，执行策略安排调用，安全策略检查物理动作，运行时记录结果。物理操作后的观测供下一轮使用。

<div class="flow"><strong>遮阳伞回放</strong><ol><li><b>D02 · 读取</b><span>obs_0001 → 像素深度 6.2 m</span></li><li><b>D03 · 执行</b><span>uav.move_body → 位置更新</span></li><li><b>D04 · 再次决策</b><span>obs_0002 → 左转检查空隙</span></li></ol></div>

### 怎样定位要改的地方？ {#decision-2}

增加可调用能力看 [Skills](skills.md)；让模型无需额外调用就看到信息，看 [Context](context.md)；调整执行与限制，看 [Policies](policies.md)。验证时把调用与动作后的观测放在一起，模型的意图文本不能单独证明动作成功。
