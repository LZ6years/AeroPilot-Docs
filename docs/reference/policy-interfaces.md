# Policy 角色

策略以 `type: policy` 声明，工厂接受关键字参数 `options`、`resources`。默认 UAV 配置包含三个策略模块，可提供多个角色。

| 角色 | 职责 | 仓库中的起点 |
|---|---|---|
| `execution` | 将工具定义映射为运行契约，检查和执行一次调用。 | `plugins/policies/uav_execution/` |
| `safety` | 检查调用参数和飞行约束，在设备动作前报告拒绝。 | `plugins/policies/uav_safety/` |
| `context_pipeline` | 将当前观测、任务状态和历史组织为模型请求。 | `plugins/policies/default_context/` |
| `history_compactor` | 压缩较早的历史，校验摘要与源记录关联。 | `plugins/policies/default_context/compaction/` |

完整的最小实现可读 `demos/plugin_extensions/policies/factory.py`。其中 `Execution.invoke` 在执行 handler 前调用 `Safety.check`，`Pipeline.build_model_context` 发布任务状态，`Compactor.validate_summary` 检查摘要对应的源。[安全策略教程](../tutorials/write-a-safety-policy.md)
