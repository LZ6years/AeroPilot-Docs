# Skills：调用、组合与开发

追踪一次嵌套工具调用，再亲手声明、启用和验证自己的只读技能。

[![Skills：调用、组合与开发](assets/chapter-7.svg)](assets/chapter-7.svg)

读图，从左到右按每一行追踪。[查看原尺寸](assets/chapter-7.svg)

<details><summary>图中文字</summary><ul><li>声明与绑定 → example.progress → read → route.read → handler.py:read</li><li>嵌套调用 → route.advance → 子调用 route.read → waypoint_index: 1</li><li>添加技能 → 描述参数 → 实现并启用 → 检查返回值</li></ul></details>

## 先跟一次父子调用 {#nested-call}

打开 `demos/plugin_extensions/demo.py`。同一会话先调用 `route.read({})`，结果是 `{"waypoint_index":0}`。随后调用 `route.advance({})`，handler 更新任务对象，再调用一次 `route.read`。这次结果在 `composite.child` 内，值为 `{"waypoint_index":1}`。

发现阶段用模块 ID `example.progress` 找声明，用贡献项 ID `read` 决定该项是否启用。调用阶段，模型使用公开名 `route.read`。检查组合关系时看 `session.invoker.audit`：示例断言第 3 条记录的 `parent_id` 等于第 2 条的 `id`。两个返回值只能说明进度变化，这条父子引用才说明谁调用了谁。

## 内置技能目录 {#skills}


模型需要主动选择某个操作时使用 skill。`plugins/skills` 下的声明给出公开名称与输入参数，运行时暴露已启用的贡献项。

### 按能力找内置工具 {#skills-1}

| 能力 | 例子 | 看什么结果 |
|---|---|---|
| 动作 | `uav.move_body`、`uav.turn_relative` | 审查后的动作、回执和新视野 |
| 感知 | `skill.pixel_depth.measure_pixel_depth` | 像素位置、观测 ID、沿视线距离 |
| 记忆 | `skill.place_memory.save_place`、同前缀下的 `list_places`、`inspect_place` | 已保存地点引用或历史证据 |
| 知识 | `knowledge.load` | 指定名称的操作指南 |
| 进度控制 | `runtime.update_plan`、`runtime.report_completed`、`runtime.report_blocked` | 计划修订或结束依据 |

### 哪些工具在本次配置生效？ {#skills-2}

从仓库根运行 `aeropilot plugins check --config configs/plugins.json --contracts`，在报告中对照 `source` 与 `name`。调整已有能力看[插件开关](manifest.md#toggle-plugin)；新增操作看[添加 skill](skills.md#new-skill)。


## 追踪一次工具调用 {#tool-call}

**问题：**为什么调用 `route.read` 会进入一个 Python 函数？怎样看到返回值？先运行仓库里的离线示例，再从结果反查声明。无需 API Key、地图或设备。

### 先运行，再读代码 {#tool-call-1}

{{sample:demo}}

**依次应看到：**

{{sample:demoOut}}

第一次读取看到航点序号 0。随后 `route.advance` 增加共享状态，再调用 `route.read`，读到的序号是 1。示例还在另一个会话替换了读取工具的实现。父工具仍调用同一公开名称，这次子调用结果包含 `implementation = external`。

### 分清三个 ID {#tool-call-2}

| 名称 | 在哪里找 | 它指什么 |
|---|---|---|
| `example.progress` | `demos/plugin_extensions/feature/module.json` 顶层 `id` | 由示例运行配置选择的模块。 |
| `read` | `contributions[]` 中一项的 ID | 只替换读取工具时，需要关闭的贡献项。 |
| `route.read` | 该项的 `name` | 对外可调用的工具名称，绑定到 `handler.py:read`。 |

<div class="flow"><strong>从文件到返回值</strong><ol><li><b>发现</b><span>roots → module.json → example.progress</span></li><li><b>选择</b><span>modules → enabled → read 贡献项</span></li><li><b>绑定</b><span>route.read → handler.py:read</span></li><li><b>调用</b><span>SkillInvocation → handler → SkillResult</span></li><li><b>核对结果</b><span>ordinary.waypoint_index = 0</span></li></ol></div>

### 启动时配置的，和调用时传入的 {#tool-call-3}

**声明片段：**下面是 `contributions[]` 内的一项，不是完整模块文件。

{{sample:manifest}}

- **`input_schema`** 定义每次调用的参数。这个示例向 `route.read` 传入 `{}`。处理函数从 `call.resources` 取得任务状态，返回附有进度快照的 `SkillResult`。
- **`options_schema`** 定义启用模块或贡献项的人可以配置哪些值，**`defaults`** 提供起始值。这个读取贡献项未声明自定义选项。像素测深工具更容易看出区别：其选项 schema 禁止额外配置字段，但每次调用必须提供三个输入字段。
- **像素测深的调用参数示例：**下方是完整的参数对象，不是一个能在离线环境里单独执行的测距命令。观测必须属于当前任务，且有配对的深度帧。

{{sample:pixelArgs}}

### 怎样换一个实现？ {#tool-call-4}

要替换读取工具，在 `example.progress` 里关闭贡献项 `read`，启用另一个导出同名工具的模块，保留 `advance`。两个提供同一公开工具名的实现同时生效会导致注册冲突。现有示例在内存中完成替换，并核对父子调用的审计关联。

如果实现的是 Policy，声明 `type: policy`，并指定 `safety` 等角色；入口是接收 `options` 和 `resources` 的工厂。此离线示例还用自己的样例策略检查一次拒绝；真实 UAV 的角度限制请看[单独的安全审查练习](policies.md#turn-limit)。[查看完整示例源码](https://github.com/LZ6years/AeroPilot/tree/master/demos/plugin_extensions)。

## 从零添加一个 skill 插件 {#new-skill}

**Agent 层。** 这次亲手写一个只读工具，返回配置里的检查点名称。练习使用独立插件配置，需要已安装的 Python 环境，无需模型、地图或设备。所有命令都从仓库根目录执行。

<div class="flow agent"><strong>第一个 skill</strong><ol><li><b>声明</b><span>demo.route_note / read → route.read</span></li><li><b>实现</b><span>handler.py:read → SkillResult</span></li><li><b>发现并启用</b><span>搜索根目录 → 模块开关 → 有效选项</span></li><li><b>调用</b><span>{} → data.checkpoint = courtyard</span></li></ol></div>

### 1 · 创建模块目录 {#new-skill-1}

从一个未被使用的 `docs-skill-demo` 目录开始。练习文件和日常模块分开存放。

{{sample:skillMk}}

### 2 · 声明对外的工具 {#new-skill-2}

将下面的完整文件保存为 `docs-skill-demo/route/module.json`。模块 ID 是 `demo.route_note`，贡献项 ID 是 `read`，工具名是 `route.read`。调用时接受空对象；检查点名称属于配置选项。

{{sample:skillManifest}}

### 3 · 实现入口函数 {#new-skill-3}

将下面的完整文件保存为 `docs-skill-demo/route/handler.py`。函数读取生效的选项，再用结构化数据返回结果。

{{sample:skillHandler}}

### 4 · 在独立配置中启用 {#new-skill-4}

把下面的完整配置保存为 `docs-skill-demo/plugins.json`。本例命令从当前工作目录解析搜索根目录。这份配置只为该贡献项覆盖默认值 `entrance`。

{{sample:skillConfig}}

### 5 · 证明工具已加载且能被调用 {#new-skill-5}

{{sample:skillCheck}}

检查报告中应看到 `demo.route_note/read`、`route.read` 和 `handler.py:read`；调用结果应有 `status: ok`，且 `data.checkpoint` 为 `courtyard`。把选项换成另一个名字后重新调用，即可验证配置生效。若发现失败，先查搜索根目录、模块 ID 和入口拼写。

要加入日常工作区，在现有 `configs/plugins.json` 中追加搜索根目录和模块条目，保留其他根目录与模块。选用唯一的公开工具名；如果有意替换已有同名实现，先关闭原贡献项，再开始新任务。上面的练习不会改写日常文件。[查配置字段](manifest.md#plugins-json) · [看现有示例怎样替换读取工具](skills.md#tool-call)。
