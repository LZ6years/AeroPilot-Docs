# module.json 字段

| 字段 | 作用 |
|---|---|
| `schema_version`、`api_version` | 声明文件格式和插件接口版本；当前示例均为 1。 |
| `id` | 模块 ID，在运行配置的 `modules` 中引用。 |
| `contributions[]` | 模块提供的贡献项；每一项有模块内唯一 ID。 |
| `type`、`name`、`entrypoint` | 类型、公开名称和 Python 入口。技能使用可调用名称，策略使用角色名称。 |
| `input_schema` | 每次调用工具时允许的输入字段、类型和约束。修改 schema 时同步修改 handler。 |
| `defaults`、`options_schema` | 模块或贡献项的默认配置和配置约束。运行方案通过 `options` 覆盖。 |
| `state_views` | 用 `key`、`entrypoint`、`audiences` 声明状态视图；受众包括模型和报告。 |

示例中的 `example.progress` 是模块 ID，`read` 是贡献项 ID，`route.read` 是调用名称。发现模块时读取声明，启用后按入口绑定实现。会话关闭时由任务资源管理器释放其拥有的资源。[开发教程](../tutorials/build-a-route-plugin.md)
