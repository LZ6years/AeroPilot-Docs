# Policies：改变执行规则

调小安全上限并验证拒绝结果，再沿执行链定位替换策略的位置。

[![Policies：改变执行规则](assets/chapter-9.svg)](assets/chapter-9.svg)

读图，从左到右按每一行追踪。[查看原尺寸](assets/chapter-9.svg)

<details><summary>图中文字</summary><ul><li>准备请求 → 早期历史 → history_compactor → context_pipeline</li><li>执行调用 → execution → safety.check → handler / 拒绝</li></ul></details>



## 四种策略角色 {#policies}


Policy 决定技能周围的运行规则。先明确要改哪一个决定，再定位对应角色。

### 四种角色各在何时调用 {#policies-1}

| 角色 | 输入 → 输出 | 查看什么 |
|---|---|---|
| `execution` | 工具定义与调用 → 执行契约与调用过程 | 哪些可同轮执行，handler 是否进入 |
| `safety` | 请求动作与约束 → 审查后的动作或干预 | 请求和审查后的转角、速度 |
| `context_pipeline` | 观测、历史、任务状态 → 模型消息 | 实际发送的请求内容 |
| `history_compactor` | 早期历史 → 校验后的摘要 | 摘要与源历史的对应 |

### 调参数还是换策略 {#policies-2}

默认实现位于 `plugins/policies/uav_execution`、`uav_safety` 和 `default_context`。数值约束先改选项，例如[45° 转向上限](policies.md#turn-limit)。要改规则本身，跟随[离线替换示例](policies.md#replace-policy)，分别检查允许与拒绝的调用。


## 把单次转向限制在 45° {#turn-limit}

**先分清要调什么。** 日常 `configs/plugins.json` 中的安全覆盖是 **90°**。`configs/host.json → native_actions.yaw_step_deg` 当前是 **30°**，这是原生转向动作的默认步长。只修改 Host 默认值，不能给显式请求的 60° 转向设一道 45° 上限。

### 找到正确字段 {#turn-limit-1}

| 谁负责 | 改哪一层 | 单位与省略后的行为 |
|---|---|---|
| 安全策略贡献项 | `modules["policies.uav_safety"].contributions.safety.options.max_yaw_step_deg` | 单位为度，须为正数。模块声明默认 30°；仓库日常配置覆盖为 90°。 |
| Host | `native_actions.yaw_step_deg` | 单位为度。控制原生转向的默认步长。这次练习保留 30°。 |

这是现有 `safety.options` 内的**选项片段**。旁边的速度、时长、扫描预算等字段都应保留。

{{sample:safeFrag}}

### 先在临时副本里验证 {#turn-limit-2}

激活环境，在仓库根目录打开 PowerShell，两段命令在同一窗口执行。第一段复制日常配置，只改副本中的角度。

{{sample:safePrepare}}

第二段从有效配置中取出策略选项，实例化仓库自带的安全审查器，把转向逐条送入动作审查方法，打印审查后的角度。全程不启动服务，也不向设备发送动作。

<a href="../assets/check_turn.py" download="check_turn.py">下载离线审查脚本</a>，保存到当前仓库根目录（仅作临时练习）。然后运行：

{{sample:runDownloaded}}

<details markdown="1">
<summary>查看同一段代码，也可直接粘贴运行</summary>

{{sample:safeProbe}}

</details>

**这份副本的预期输出：**

{{sample:safeExpected}}

范围内的值保留，超限的正负角度均被裁到边界。策略还会把限制写进工具 schema，走正常工具参数校验的请求有可能在到达这层审查前就被拒绝。上面的探针直接验证动作审查层；每个请求用新的审查器，避免前一次转向消耗扫描预算。

### 生效和恢复 {#turn-limit-3}

要用于后续任务，只在真正的 `configs/plugins.json` 中修改同一字段并保存，运行[启停指南的注册表检查](manifest.md#toggle-plugin)，再创建**新任务**。要离线检查真实配置的有效角度，先设置 `$trial = 'configs/plugins.json'` 再执行第二段。恢复时写回之前记下的覆盖值（出厂配置是 90°）。在没有继承的出厂配置中，直接删这项会回到声明的 30°，不会恢复 90°。如果只做了临时练习，日常配置无需恢复。

[查看选项层级](manifest.md#plugins-json) · [追踪工具调用](skills.md#tool-call)

## 编写与替换 Policy {#replace-policy}


用离线扩展示例实现一个遇到 `deny=true` 就拒绝调用的规则。这是航点示例的策略，真实飞行策略另需设备和安全验证。

### 声明并绑定角色 {#replace-policy-1}

查看 `demos/plugin_extensions/policies/module.json` 中名称为 `safety` 的 `policy` 贡献项。入口 `factory.py:safety` 接收关键字参数 `options` 和 `resources` 并返回 Safety 对象。示例执行策略在 `invoke` 中先调用 `self.safety.check(invocation)`，才进入 `execute()`。

### 验证与替换 {#replace-policy-2}

{{sample:policycheck}}

正常读取成功；带 `deny` 的请求在进入 handler 前抛出 ValueError。替换自己的策略时，关闭原角色贡献项，启用声明同一角色的新模块，检查契约并开始新任务。确认生效列表里该角色只有一个来源，再核对拒绝行为。

### 最小规则的实现 {#replace-policy-3}

工厂返回下面的对象。`check` 抛出的异常由调用方记录为拒绝；处理器只会在检查通过后执行。

~~~python
class Safety:
    def check(self, invocation):
        if invocation.args.get('deny'): raise ValueError('Rejected by example safety')
~~~
