# 检查一次飞行

先记录终端或 Web 显示的 conversation、session 和 run ID。对话保存用户可读的交互，session 对应本次场景连接，run 对应冻结配置和执行文件。

1. 打开工作台对话的运行详情，找到目标指令和对应工具调用。
2. 将动作参数、执行回执和动作后的首个观测并排查看。模型提出动作、设备接受动作和动作实际达到目标是不同时间点。
3. 在运行目录查看 `config/maps.json`、`config/map_revision.json` 和 `operator/configuration.json`，确认所选地图和任务配置。
4. 需要定位感知或轨迹差异时，按观测 ID 对照 `memory/observations.jsonl`、`memory/actions.jsonl` 和图像文件。

本次 Windows 验证中，终端要求右转 15°，回执约为 17.2°，后续微调未达到精确目标，任务报告未完成。该例可以用来检查设备反馈是如何进入下一轮决策的。

## 工作台数据与运行目录

模型和地图在 `configs/models/` 和 `configs/maps/`，日常插件和 Host 配置在 `configs/`，工作台状态在仓库的 `.operator/workbench/`。

| 相对工作台目录 | 内容 |
|---|---|
| `state/operator.sqlite3` | 对话、消息、运行关联、版本记录、永久删除记录以及当前会话选择。SQLite 运行时可能产生 WAL 和 SHM 文件。 |
| `state/task_results/<session_id>/` | 导入导航任务的首轮摘要。配置评测器时可能有指标、轨迹读取边界；异常时可能有错误文件。 |
| `state/imports/` | 已导入的历史运行副本，供回放。 |
| `import-sources/` | 允许显式选取历史运行的来源目录。 |
| `runs/<run_id>/` | 本次飞行的配置快照、观测、动作、媒体、运行时与工作台事件。 |
| `logs/service.log` | 本机服务的启动与运行日志。 |
| `backups/` | 迁移时显式替换的本机配置备份。 |

旧版本的 `state/model-secrets/` 保存凭据引用对应的文件。迁移命令在原 Windows 用户下读取受保护的凭据，并写入用户选择的本机模型 JSON。旧数据库可能位于 `.operator/operator.sqlite3`，可显式指定迁移来源。

存储占用和删除范围见新版[运行检查：存储与永久删除](../zh/history.md#storage)。当前默认配置和活动环境受保护，旧回收站迁移的逐项结果保存在 `state/deletion-migration.json`。
