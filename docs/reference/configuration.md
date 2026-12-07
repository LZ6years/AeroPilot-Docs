# 模型、地图与插件文件

仓库下的 `configs/examples/` 是公共模板。CLI 与 Web 共用 `configs/plugins.json`。模型、地图保存在 `configs/models/` 和 `configs/maps/`。可以手动编辑后刷新；网页保存前会检查加载时的版本。初始化无需已有数据库。

| 文件 | 关键字段 |
|---|---|
| `.operator/workbench/settings.json` | `default_model`、`default_map` 取对应文件名去掉扩展名后的 ID。 |
| `configs/models/<id>.json` | `display_name`、`model_name`、`base_url`、`api_protocol`、`api_key`，以及可选的超时、重试、流式传输和推理设置。 |
| `configs/maps/<map_id>.json` | `map` 保存 MapPackage；`port_policy` 控制端口分配；`enabled` 和 `display_name` 控制选择与显示。 |
| 仓库的 `configs/plugins.json` | `modules.<id>.enabled` 控制启停，可在贡献项中覆盖选项。 |
| 仓库的 `configs/host.json` | 原生动作、稳定控制和结束动作。默认 `shutdown: hover`，AerialVLN 同样使用此值。 |

模型 Key 明文保存在被 Git 忽略的本机模型文件中。网页只显示是否已配置；模型列表和任务快照使用脱敏字段。编辑其他字段时保留现有 Key。模型协议支持 `chat_completions` 和 `responses`。

受管地图需要可执行程序、匹配的相机和载具。未配置 `initialization.initial_state` 时使用模拟器默认出生点，仍检查观测和碰撞；需要自定义起点时再填写位姿。位置为 NED 米，姿态为 XYZW 单位四元数。CityEnviron 模板支持 `AEROPILOT_CITYENVIRON_ROOT`，AirVLN 和 UnrealZoo 对应 `AEROPILOT_AIRVLN_ROOT`、`AEROPILOT_UNREALZOO_ROOT`。环境变量在服务启动前设置；也可以在文件中直接填写解压目录。Web 中的地图来源显示实际文件位置。

## 迁移旧工作台

先关闭服务，再执行 `aeropilot config migrate` 查看来源和目标。如多个来源提供同 ID 的不同配置，按预览选择 `--source KIND/ID=PATH`；存在未解决的冲突时不会应用迁移。默认检查旧工作台的数据库和种子文件、原模型环境文件；指定另一份数据库时使用 `--database PATH`。确认条目后执行 `aeropilot config migrate --apply`。显式替换前会备份同名本机文件。原有 SQLite 会话和历史不需要导入地图 JSON 才能保存。

旧工程脚本仍可显式读取环境文件。当前模型环境变量支持 `AEROPILOT_MODEL_*` 和 `FLYAGENT_MODEL_*`，同一来源的新前缀优先。评测配置的 `env_path` 也可以直接指向本机模型 JSON。

旧版本在 `configs/local/plugins/<id>.json` 保存的选中方案也会出现在迁移预览中。插件迁移目标为 `configs/plugins.json`；若需选择来源，用 `--source plugins/default=路径`。如需替换根文件，再显式提供 `--replace plugins/default`。应用前备份原文件，其他旧方案及历史版本保留。

对于旧评测目录中的本机 `*.plugins.local`，预览还会列出引用旧 UAV 模板的文件。应用时备份原文件，并把其继承路径指向固定评测配置。

新工作区没有个人地图。先选[本地地图示例](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/maps/cityenviron_win64.json)、[远端 SSH 示例](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/maps/remote_ssh.json)或[模型示例](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/models/main.json)，保存后 CLI、Web 和手工编辑共用实际文件。评测的 `map_config_path` 可填写一个地图 ID（例如 `new_york`）或显式目录文件。旧 `configs/local/` 先用 `aeropilot config migrate` 预览，再用 `--apply` 迁移。
