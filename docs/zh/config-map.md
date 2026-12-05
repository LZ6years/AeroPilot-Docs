# 配置、命令、HTTP 与故障定位

从可见症状定位配置、服务或执行记录，再查命令与接口。


## 配置文件放在哪里 {#config-map}

**先明确想改什么。** 想换一张地图，修改默认选择；想让同一张地图指向另一个可执行文件，修改该地图的配置；想关掉测深工具，则去改插件开关。

### 沿着文件走一遍 {#config-map-1}

<div class="flow"><strong>从公共示例到一次飞行记录</strong><ol><li><b>选择示例</b><span>configs/examples/{maps,models}/ · 公开模板</span></li><li><b>保存个人配置</b><span>Web 或 CLI 写入 configs/maps/ 或 configs/models/</span></li><li><b>设为默认</b><span>.operator/workbench/settings.json 记录选中的 ID</span></li><li><b>开始新任务</b><span>运行时也读取 plugins.json 和 host.json</span></li><li><b>检查这次运行</b><span>运行目录保留这次使用的配置</span></li></ol></div>

| 文件 | 谁来写 | 控制什么 |
|---|---|---|
| `configs/examples/maps/` 和 `configs/examples/models/` | 由项目发布示例。 | 用户选模板后创建自己的文件。修改模板不会更新已有配置。 |
| `configs/maps/<id>.json` | 地图表单、CLI 向导或手改。 | 实际地图。CityEnviron 用 `map.root` 和 `map.launch.windows` 定位程序。本机地图 ID 与场景的 `map.scene_id` 分开。 |
| `configs/models/<id>.json` | 模型表单、CLI 向导或手改。 | 实际模型。本机 ID 取自文件名。`model_name` 是服务商的模型标识；`base_url` 和 `api_protocol` 决定如何连接。 |
| `.operator/workbench/settings.json` | 通过工作台或 CLI 设置默认时写入。 | `default_model`、`default_map` 引用本机配置文件的 ID，不带 `.json`。 |
| `configs/plugins.json` | Web 模块页、CLI 或手改。 | 日常模块开关与参数覆盖。[逐层读字段](manifest.md#plugins-json)。 |
| `configs/host.json` | 项目默认值或手改。 | 原生动作的默认值、稳定控制和结束行为。[默认步长与安全上限](policies.md#turn-limit)。 |

**举例：**保存 `configs/models/first-flight.json` 后，本机选择的是 `first-flight`，服务商的模型名称可以完全不同。Key 保存在这份本机私有文件中，表单只显示是否已配置。实际配置和 Key 不应提交到 Git。

### 怎样证明这次飞行用了什么？ {#config-map-2}

用聊天中显示的 run ID 找到 `.operator/workbench/runs/<run_id>/`。查看 `config/maps.json`、`config/map_revision.json` 和 `operator/configuration.json`，核对本次地图与任务配置。把记录的版本与保存的版本对照，再用 `memory/observations.jsonl` 或 `memory/actions.jsonl` 查动作发生后的结果。修改默认项影响后续任务，旧运行以它自己的快照为准。

[配置第一次飞行](first-flight.md) · [只改插件，不动地图](manifest.md#toggle-plugin)

公开样例：[模型](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/models/main.json) · [本地 CityEnviron](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/maps/cityenviron_win64.json) · [远端 SSH](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/maps/remote_ssh.json)。模型协议支持 `chat_completions` 和 `responses`，按服务端实际协议选择。

## CLI 命令速查 {#cli}


在已激活的项目环境中使用入口命令。运行 `aeropilot --help` 或子命令的帮助查看参数。需要隔离工作区时，把 `--root PATH --port PORT` 放在子命令之前。

### 按目的找命令 {#cli-1}

| 目的 | 子命令 | 预期效果 |
|---|---|---|
| 打开网页 / 检查状态 | `web` / `status` | 本机工作台 / 工作区与会话状态 |
| 开始或接续对话 | `chat` 或 `start` | 使用活动场景或默认地图 |
| 配置 / 列出地图 | `map configure` / `map list` | 保存个人地图 / 打印可见 ID |
| 受管启动 / 连接 / 释放 | `map start` / `map attach` / `map stop` | 按场景归属决定是否管理进程 |
| 配置 / 探测模型 | `model configure` / `model test` | 模型配置与默认项 / 文本探针 |
| 检查 / 启停模块 | `plugins list` / `plugins enable ID` / `plugins disable ID` | 状态列表或保存的新版本 |
| 预览迁移 | `config migrate` | 先看变更；确认后 `--apply` 写入 |
| 关闭本机服务 | `service stop` | 活动场景需要显式确认 |

对话中 `/quit` 释放终端控制。首次操作请按 [Windows 首飞](first-flight.md) 的顺序进行。


## 工作台 HTTP 索引 {#http}


当你需要为本机工作台编写客户端时读本页。使用 `aeropilot web` 或 `status` 启动服务；默认端口为 8000，自定义端口时替换 URL。

### 从两个只读请求开始 {#http-1}

{{sample:readApi}}

第一个响应描述服务，第二个响应列出已保存地图。编辑模块可直接用 Web 表单；外部客户端应先读取 `/api/v1/config-profiles/default`，取出 revision，再基于该版本保存。过期保存需要重新加载和核对差异。示例中不要放真实模型 Key。

### 资源索引 {#http-2}

| 分组 | 用途 |
|---|---|
| 健康、能力、工作区、设置 | 识别服务、当前工作区和默认选择 |
| 模型 / 环境配置 | 配置模型端点与地图 |
| 模块目录 / 配置版本 | 发现模块、校验、保存新版本 |
| 对话 / 会话 / 运行 | 查看用户指令、连接与冻结结果 |
| 存储 / 回收站 / 服务 | 管理本机数据或服务生命周期 |

可在[仓库 OpenAPI 快照](assets/operator-api.openapi.json)查方法与请求 schema，接入前与当前服务的 `/openapi.json` 核对。飞行代码请读 [EnvClient](interfaces.md)。

### 按资源查找 HTTP 方法 {#http-3}

展开资源查看方法和路径。请求体与响应体见上面的 OpenAPI 定义。

<details><summary>api (15)</summary><ul><li><code>GET /api/health</code> — Health</li><li><code>GET /api/maps</code> — Maps</li><li><code>GET /api/runs</code> — Runs</li><li><code>GET /api/runs/{identity}/assets/{asset_id}</code> — Asset</li><li><code>GET /api/runs/{identity}/decisions/{decision_id}</code> — Decision</li><li><code>GET /api/runs/{identity}/decisions/{decision_id}/audit</code> — Audit</li><li><code>GET /api/runs/{identity}/timeline</code> — Timeline</li><li><code>GET /api/sessions</code> — Sessions</li><li><code>POST /api/sessions</code> — Create</li><li><code>GET /api/sessions/{identity}</code> — Session</li><li><code>DELETE /api/sessions/{identity}</code> — Close</li><li><code>POST /api/sessions/{identity}/control</code> — Control</li><li><code>GET /api/sessions/{identity}/events</code> — Events</li><li><code>POST /api/sessions/{identity}/instructions</code> — Instruction</li><li><code>GET /api/sessions/{identity}/preview.mjpeg</code> — Preview</li></ul></details>

<details><summary>capabilities (1)</summary><ul><li><code>GET /api/v1/capabilities</code> — Capabilities</li></ul></details>

<details><summary>config-profiles (5)</summary><ul><li><code>GET /api/v1/config-profiles</code> — Profiles</li><li><code>POST /api/v1/config-profiles/validate</code> — Validate Configuration</li><li><code>GET /api/v1/config-profiles/{profile_id}</code> — Revision</li><li><code>GET /api/v1/config-profiles/{profile_id}/diff</code> — Difference</li><li><code>POST /api/v1/config-profiles/{profile_id}/revisions</code> — Save Revision</li></ul></details>

<details><summary>conversations (15)</summary><ul><li><code>GET /api/v1/conversations</code> — Conversations</li><li><code>POST /api/v1/conversations</code> — Create</li><li><code>GET /api/v1/conversations/{identity}</code> — Get</li><li><code>PATCH /api/v1/conversations/{identity}</code> — Update</li><li><code>GET /api/v1/conversations/{identity}/events</code> — Events</li><li><code>POST /api/v1/conversations/{identity}/input-requests/{request_id}/answers</code> — Answer</li><li><code>GET /api/v1/conversations/{identity}/messages</code> — Messages</li><li><code>POST /api/v1/conversations/{identity}/messages</code> — Submit</li><li><code>GET /api/v1/conversations/{identity}/model-selection</code> — Selected Model</li><li><code>PUT /api/v1/conversations/{identity}/model-selection</code> — Select Model</li><li><code>POST /api/v1/conversations/{identity}/restore</code> — Restore</li><li><code>GET /api/v1/conversations/{identity}/snapshot</code> — Snapshot</li><li><code>POST /api/v1/conversations/{identity}/task-imports</code> — Upload</li><li><code>GET /api/v1/conversations/{identity}/task-imports/{import_id}</code> — Preview</li><li><code>POST /api/v1/conversations/{identity}/trash</code> — Trash</li></ul></details>

<details><summary>environment-profiles (9)</summary><ul><li><code>GET /api/v1/environment-profiles</code> — Environment Profiles</li><li><code>POST /api/v1/environment-profiles</code> — Create Environment</li><li><code>POST /api/v1/environment-profiles/import</code> — Import Environments</li><li><code>POST /api/v1/environment-profiles/import-preview</code> — Preview Environment Import</li><li><code>POST /api/v1/environment-profiles/validate</code> — Validate Environment</li><li><code>GET /api/v1/environment-profiles/{identity}</code> — Environment Profile</li><li><code>PATCH /api/v1/environment-profiles/{identity}</code> — Update Environment</li><li><code>POST /api/v1/environment-profiles/{identity}/disable</code> — Disable Environment</li><li><code>GET /api/v1/environment-profiles/{identity}/export</code> — Export Environment</li></ul></details>

<details><summary>environments (1)</summary><ul><li><code>GET /api/v1/environments</code> — Environments</li></ul></details>

<details><summary>health (1)</summary><ul><li><code>GET /api/v1/health</code> — Health</li></ul></details>

<details><summary>model-profiles (4)</summary><ul><li><code>GET /api/v1/model-profiles</code> — Model Profiles</li><li><code>POST /api/v1/model-profiles</code> — Create Model</li><li><code>POST /api/v1/model-profiles/test</code> — Test Model</li><li><code>PATCH /api/v1/model-profiles/{identity}</code> — Update Model</li></ul></details>

<details><summary>module-catalog (1)</summary><ul><li><code>GET /api/v1/module-catalog</code> — Catalog</li></ul></details>

<details><summary>path-browser (1)</summary><ul><li><code>POST /api/v1/path-browser/list</code> — Browse</li></ul></details>

<details><summary>recycle-bin (3)</summary><ul><li><code>GET /api/v1/recycle-bin</code> — Listing</li><li><code>POST /api/v1/recycle-bin/{kind}/{identity}/restore</code> — Restore</li><li><code>POST /api/v1/recycle-bin/{kind}/{identity}/trash</code> — Trash</li></ul></details>

<details><summary>runs (14)</summary><ul><li><code>GET /api/v1/runs</code> — Runs</li><li><code>GET /api/v1/runs/import-sources</code> — Import Sources</li><li><code>POST /api/v1/runs/imports</code> — Import Run</li><li><code>POST /api/v1/runs/imports/upload</code> — Upload Run</li><li><code>GET /api/v1/runs/{identity}/activity</code> — Activity</li><li><code>GET /api/v1/runs/{identity}/assets/{asset_id}</code> — Asset</li><li><code>GET /api/v1/runs/{identity}/configuration</code> — Configuration</li><li><code>GET /api/v1/runs/{identity}/decisions/{decision_id}</code> — Decision</li><li><code>GET /api/v1/runs/{identity}/decisions/{decision_id}/audit</code> — Audit</li><li><code>GET /api/v1/runs/{identity}/decisions/{decision_id}/context</code> — Context</li><li><code>GET /api/v1/runs/{identity}/evaluation</code> — Evaluation</li><li><code>GET /api/v1/runs/{identity}/invocations</code> — Invocations</li><li><code>GET /api/v1/runs/{identity}/process</code> — Process</li><li><code>GET /api/v1/runs/{identity}/timeline</code> — Timeline</li></ul></details>

<details><summary>service (1)</summary><ul><li><code>POST /api/v1/service/stop</code> — Stop Service</li></ul></details>

<details><summary>sessions (6)</summary><ul><li><code>GET /api/v1/sessions</code> — Sessions</li><li><code>POST /api/v1/sessions</code> — Create</li><li><code>GET /api/v1/sessions/{identity}</code> — Get</li><li><code>DELETE /api/v1/sessions/{identity}</code> — Close</li><li><code>POST /api/v1/sessions/{identity}/controls</code> — Control</li><li><code>GET /api/v1/sessions/{identity}/preview.mjpeg</code> — Preview</li></ul></details>

<details><summary>settings (2)</summary><ul><li><code>PUT /api/v1/settings/default-model</code> — Default Model</li><li><code>GET /api/v1/settings/runtime-summary</code> — Runtime Summary</li></ul></details>

<details><summary>storage (4)</summary><ul><li><code>GET /api/v1/storage/items</code> — Storage Items</li><li><code>POST /api/v1/storage/scan</code> — Scan</li><li><code>POST /api/v1/storage/{kind}/{identity}/cleanup</code> — Cleanup</li><li><code>POST /api/v1/storage/{kind}/{identity}/preview</code> — Cleanup Preview</li></ul></details>

<details><summary>workspace (5)</summary><ul><li><code>GET /api/v1/workspace</code> — Workspace</li><li><code>GET /api/v1/workspace/current</code> — Current Conversation</li><li><code>PUT /api/v1/workspace/current/{identity}</code> — Choose Conversation</li><li><code>PUT /api/v1/workspace/defaults/{kind}/{identity}</code> — Set Default</li><li><code>GET /api/v1/workspace/map-templates</code> — Map Templates</li></ul></details>

## 按现象定位问题 {#diagnose}


从第一个失败的检查点入手。一次只改一处，复查该层后再测试后面的层。

### 按现象找页面 {#diagnose-1}

| 现象 | 第一项检查 | 看哪一页 |
|---|---|---|
| Web 与 CLI 配置不同 | 工作区、端口、保存版本和默认 ID 是否一致？ | [工作区](terminal.md#web-cli) |
| 模型文本探测失败 | URL、协议、服务商模型名与 Key | [模型](model.md) |
| 模块开启但工具消失 | 是否单独禁用了贡献项？看有效注册表。 | [插件配置](manifest.md#plugins-json) |
| 模型输入没有任务进度 | 状态视图是否对 model 可见，且管道确实放入了消息？ | [状态视图](context.md#state-view) |
| 地图保存后场景未就绪 | 程序在哪台机器？协议和进程归属是否正确？ | [场景生命周期](interfaces.md#scenes) |
| 连接成功但图像异常 | 模态、车辆和相机是否匹配？ | [观测](interfaces.md#observations) |
| 收到动作回执但未达目标 | 对照审查后的请求、实测运动和新图。 | [运行记录](history.md#inspect-run) |

### 记录定位所需信息 {#diagnose-2}

保留本机地图/模型 ID、配置版本、会话/run ID、决策 ID、观测 ID 和工具调用 ID。分享该事件的脱敏片段，去除凭据与私有主机路径。
