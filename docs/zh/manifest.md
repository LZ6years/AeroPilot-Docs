# 插件 JSON：声明、启用与替换

从一个模块声明追到有效工具清单，再验证模块开关与单项覆盖。

[![插件 JSON：声明、启用与替换](assets/chapter-10.svg)](assets/chapter-10.svg)

读图，从左到右按每一行追踪。[查看原尺寸](assets/chapter-10.svg)

<details><summary>图中文字</summary><ul><li>发现 → 搜索根目录 → module.json → 贡献项声明</li><li>装配 → plugins.json → 开关与覆盖 → 有效工具</li></ul></details>



## 读懂 module.json {#manifest}


添加实现时读 `module.json`；它说明框架能够发现和注册什么。仅打开已安装工具时应去改运行配置。

### 模块与贡献项字段 {#manifest-1}

| 层级或字段 | 实际意义 |
|---|---|
| `schema_version`、`api_version` | 必填，当前契约均为 1。 |
| `id`、`contributions[]` | 必填模块 ID 和贡献项声明；每项有 ID、类型与公开名称。 |
| `defaults`、`options_schema` | 模块或贡献项各自作用域的默认选项和配置约束。 |
| `entrypoint`、`validation_entrypoint` | 实现入口与可选校验入口；文件路径按声明所在目录解析。 |
| 技能的 `input_schema`、`profile` | 调用时参数与执行分类；与配置选项的校验分开。 |
| `state_views[]` | 向指定受众发布状态快照的键、入口、顺序和受众。 |

### 对照使用方读声明 {#manifest-2}

{{sample:manifest}}

这段片段是 `example.progress` 里的一个贡献项。配置里引用本地 ID `read`，模型调用 `route.read`，实现绑定到 `handler.py:read`。可直接使用的完整文件和验证命令见[新增 skill](skills.md#new-skill)；运行配置覆盖见 [plugins.json](manifest.md#plugins-json)。字段校验以[模块契约](https://github.com/LZ6years/AeroPilot/blob/master/src/core/plugins/contracts/module.py)为准。

### 校验器还会检查什么 {#manifest-3}

同一模块内的贡献项 ID 必须唯一。`type` 取 `skill`、`context`、`policy` 或 `knowledge`；除知识条目外都要求实现入口。技能还需要非空 `profile`。`visibility` 默认为 `model`，设为 `internal` 时用于内部调用。

可选的 `prompts` 按 `slot` 注入，`text` 与 `path` 二选一。`state_views` 的每一项必须指定 `key`、`entrypoint` 和非空的 `audiences`。可选 `order` 调整顺序，`display` 声明展示方式。

## 从外到内读 plugins.json {#plugins-json}

打开[仓库公开配置](https://github.com/LZ6years/AeroPilot/blob/master/configs/plugins.json)。沿着 `skills.pixel_depth` 这个模块，看框架如何从发现声明走到启用工具。以下命令在仓库根目录运行；检查 CLI 用当前目录作为注册表的基准目录，相对搜索路径 `plugins` 从这里解析。

### 一份可单独读取的完整 JSON {#plugins-json-1}

这是**完整的检查示例**，只选择像素测深。请用临时文件试读，日常飞行配置还包含其他技能和策略。

{{sample:minimal}}

下面的 PowerShell 在临时文件中创建同一份示例，并检查实际加载结果，不动日常配置。

{{sample:saveMinimal}}

预期来源：`skills.pixel_depth/measure_pixel_depth`；预期公开名称：`skill.pixel_depth.measure_pixel_depth`。

### 字段逐层查 {#plugins-json-2}

| 字段路径 | 类型与缺省行为 | 填进去会怎样 |
|---|---|---|
| `roots` | 目录字符串数组；省略时为 `["plugins"]`。 | 去哪些目录发现模块声明。这里填目录，不填模块 ID。 |
| `modules` | 按模块 ID 索引的对象；省略为空选择。 | 用 `module.json` 里的 ID 配置已发现模块。列入一个未知模块会报错。 |
| `modules.<id>.enabled` | 布尔值；省略为 `false`。 | 设为 `true` 才允许模块提供贡献项。仅发现声明，不会自动启用模块。 |
| `modules.<id>.options` | 对象；省略使用模块声明的默认值。 | 覆盖**模块级** schema 允许的共享设置。 |
| `modules.<id>.contributions` | 按贡献项 ID 索引的对象；省略表示不覆盖单项。 | 在像素测深里，键是 `measure_pixel_depth`。写入未知贡献项 ID 会报错。 |
| `…contributions.<entry>.enabled` | 布尔值；在**已启用的模块内**省略为 `true`。 | `false` 只移除这一个贡献项。 |
| `…contributions.<entry>.options` | 对象；省略使用贡献项默认值。 | 覆盖**贡献项级** schema 允许的设置，和模块级选项分开。 |
| `extends` | 可选，字符串路径或路径列表。 | 高级配置可继承其他配置。相对父路径按子文件所在目录解析。先按顺序合并父配置，再合并子配置；删覆盖后应检查有效值。 |

### 怎么增、改、删 {#plugins-json-3}

- **增加已安装模块：**从它的 `module.json` 复制 ID，放进 `modules` 并设 `enabled: true`。如果自定义模块在搜索目录之外，还要加入对应搜索根目录。
- **修改选项：**先确认谁拥有该选项。下方片段属于 `modules["skills.place_memory"]`；`merge_horizontal_m` 的单位是米。不能把它填进像素测深工具，后者的工具级选项 schema 不接收额外字段。
- **停用：**在目标层设置 `enabled: false`。要**撤销某个本地参数覆盖**，则只删这个参数；继承值或声明默认值可能重新生效。
- **验证：**使用[启停练习里的有效配置报告](manifest.md#toggle-plugin)。若报错点名某模块或贡献项，优先核对 ID 与选项 schema；恢复最后一份合法配置，再次检查。

{{sample:moduleOpt}}

### 这三个名字分别在哪里用？ {#plugins-json-4}

`skills.pixel_depth` 是开关所用的模块名；`measure_pixel_depth` 是配置里引用的贡献项 ID；`skill.pixel_depth.measure_pixel_depth` 是模型发起调用时用的公开名称。`pixel_x` 和 `pixel_y` 在每次调用时传入，不是启动选项。[看一次实际接口](skills.md#tool-call)。

## 启停像素测深插件 {#toggle-plugin}

**目标：**让下一个任务看不到 `skill.pixel_depth.measure_pixel_depth`，验证之后再恢复。下面三种方式改的是**同一份 `configs/plugins.json`**。选一种操作即可。命令从已激活环境的仓库根目录执行。

### 先看原来的状态 {#toggle-plugin-1}

记下原状态；如果有自己加的参数，先保存副本。仓库默认启用 `skills.pixel_depth`。若你的配置本来就关着，练习结束时恢复原状。

{{sample:list}}

PowerShell 输出中应能看到 `id = skills.pixel_depth` 和 `enabled = True`。

### 三种改法，任选一种 {#toggle-plugin-2}

| 入口 | 在哪里关闭 | 如何保存、确认 |
|---|---|---|
| **CLI** | 执行下方命令，用**模块 ID**。 | 修改命令返回保存的版本；后面的列表应显示 `False`。 |
| **Web** | 在设置中打开**模块配置**，在模块目录搜索 `skills.pixel_depth`，关闭该模块开关。 | 点**校验配置**，再点**保存新版本**。刷新页面重新搜索，确认开关仍然关闭。 |
| **手改 JSON** | 打开 `configs/plugins.json`，在 `modules` 里只把 `skills.pixel_depth.enabled` 改为 `false`。 | 保存合法 JSON，重新列出状态，再用下方命令检查有效工具。 |

{{sample:disable}}

**手改片段，位置是现有 `modules` 对象内部。** 如果模块已配置选项或贡献项，保留它们，只改布尔值。

{{sample:modOff}}

### 证明工具确实消失了 {#toggle-plugin-3}

{{sample:inspect}}

在出厂配置中，关闭后数量从 **1 变成 0**。这是本地模块注册和入口检查，不调用模型或模拟器。已开始的任务保留冻结配置，要让飞行使用新设置，应创建新任务。如果 Web 页面在你手改之前就已打开，保存过期草稿时提示冲突，先刷新读取新版本，再重新编辑。

### 恢复，并区分“只关一个贡献项” {#toggle-plugin-4}

{{sample:enable}}

再查一次数量：模块和贡献项都开启时应恢复为 **1**。使用 Web 的话，打开同一个模块开关并保存新版本即可。

要保留模块、只隐藏其中一项，需用**贡献项 ID** 设置开关。下面是 **`modules["skills.pixel_depth"]` 的内容**，不是完整插件配置。像素测深模块只有这一个工具，关掉贡献项后有效工具数也会变成零；含多个工具的模块则能继续提供其他启用项。

{{sample:subOff}}

撤销这个例子时，删除 `measure_pixel_depth` 的覆盖，或把该项 `enabled` 改回 `true`。只打开模块开关不能覆盖内部被显式关闭的贡献项。

[逐层读配置字段](manifest.md#plugins-json) · [试一下 45° 安全上限](policies.md#turn-limit)

### 替换同名工具 {#toggle-plugin-5}

在原模块关闭读取贡献项，再启用新的同名提供者，重新装配会话。调用方仍使用同一工具名。[离线核对替换后的输出](skills.md#tool-call)。


## 逐字段读懂航点示例 {#field-guide}

| Field | Value / type | 作用与省略行为 |
|---|---|---|
| `schema_version / api_version` | `1` | 文件格式 / 插件接口版本；当前契约要求两者为 1 |
| `id` | `demo.route_note` | 必填模块 ID，运行配置的 modules 用它选择模块 |
| `contributions` | `array` | 必填贡献项列表；项内 ID 必须唯一 |
| `contributions[].id` | `read` | 必填模块内名称；用于关闭单项或覆盖选项 |
| `type` | `skill` | 必填；skill / context / knowledge / policy |
| `name` | `route.read` | 必填公开名称；技能被模型用此名调用 |
| `description` | `string` | 告诉模型工具用途；描述应与 handler 行为一致 |
| `profile` | `read` | 技能必填；交给 execution 策略解释执行方式 |
| `entrypoint` | `handler.py:read` | 知识之外必填；相对模块目录定位文件，再取 callable |
| `input_schema` | `object` | 校验每次调用参数；空 properties 加 additionalProperties:false 表示只接受空对象 |
| `defaults` | `object` | 省略时为空；模块和贡献项各有自己的默认选项 |
| `options_schema` | `object` | 约束用户覆盖的选项；省略为对象 schema |
| `properties` | `object` | JSON Schema 的字段定义，不会自动填默认值 |
| `required` | `array` | 列出必须出现的字段；省略时未要求字段出现 |
| `additionalProperties` | `false` | 拒绝未声明字段；省略时 JSON Schema 默认允许额外字段 |
| `minLength` | `1` | 字符串至少 1 字符；空字符串非法 |

在本章完整示例中，`defaults.checkpoint` 是 `entrance`。运行配置将该贡献项的 `options.checkpoint` 覆盖为 `courtyard`。调用 `route.read` 传 `{}`，handler 从有效选项读到 `courtyard`。传 `{"checkpoint":"x"}` 作为调用参数会违反 input_schema；将配置选项改为 `""` 会违反 minLength。分别用 `plugins check` 和 `plugins call` 验证这两类错误。
