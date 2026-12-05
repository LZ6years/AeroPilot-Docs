# CLI 命令

运行 `aeropilot --help` 查看命令树。默认工作区是安装来源的仓库；可在子命令前指定 `--root PATH --port PORT`。服务默认只监听本机 8000 端口。

| 命令 | 行为 |
|---|---|
| `aeropilot` | 交互终端打开菜单；无交互输入时显示帮助。 |
| `chat`、`start` | 接续活动场景，无活动场景时启动默认地图。可指定 `--map-id`。 |
| `map list`、`map configure` | 列出地图；编辑已有地图或从模板创建地图，保存后设为默认。 |
| `map start`、`map attach` | 受管启动或连接外部场景。重复调用复用当前场景。 |
| `map stop` | 结束场景连接。受管场景释放其进程，外部场景保留。 |
| `model configure`、`model test` | 保存模型、设为默认、用短文本请求验证连接。 |
| `plugins list`、`plugins enable ID`、`plugins disable ID` | 查看模块状态，或修改共享插件文件中的开关。 |
| `web`、`status` | 打开当前对话网页，或检查配置错误、会话与场景状态。 |
| `config migrate` | 预览旧配置。增加 `--apply` 后迁入本机文件；替换冲突项需指定 `--replace KIND/ID`。 |
| `service stop` | 正常停止由本工作区启动的服务；活动场景需要显式加 `--confirm`。 |

原显式 `--config` 工程入口、`smoke-test`、`observation-smoke-test` 和 `run-task` 仍可用于独立诊断。常规跨端飞行请使用菜单或 `chat`。
