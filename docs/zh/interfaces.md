# 场景、观测与动作

获得一个场景实例，读观测、发送动作，再用新观测检查结果。

[![场景、观测与动作](assets/chapter-11.svg)](assets/chapter-11.svg)

读图，从左到右按每一行追踪。[查看原尺寸](assets/chapter-11.svg)

<details><summary>图中文字</summary><ul><li>用户入口 → Web 或 CLI → 工作台服务 → 场景选择</li><li>环境调用 → 场景实例 → 观测 → 动作 → 回执 → 新观测</li></ul></details>



## 区分 Operator API 与 EnvClient {#interfaces}


先看调用方再选接口。Web 与 CLI 调用 Operator API；运行时与评测代码使用 `src.env_client.EnvClient` 访问场景。

### 对照两种请求 {#interfaces-1}

| 调用方 | 输入 | 返回 |
|---|---|---|
| CLI 或浏览器 | `GET /api/v1/environment-profiles` | 已保存地图的配置，不是摄像机图像 |
| 使用 EnvClient 的运行时 | `get_observation(instance_id, agent_id, modalities)` | 属于已运行场景实例的观测 |

### 检查边界 {#interfaces-2}

启动场景前执行 `aeropilot map list`。看到条目能证明配置可读。就绪情况还要用[场景生命周期](interfaces.md#scenes)和[观测](interfaces.md#observations)检查。公共调用方不应直接导入后端 SDK。[HTTP 接口索引](config-map.md#http)。


## 场景生命周期 {#scenes}


场景接口用来取得和释放运行实例。本机地图 ID 指向已保存配置；实例 ID 指向已启动的场景，之后读取观测和执行动作都用实例 ID。

### 生命周期 {#scenes-1}

<div class="flow"><strong>EnvClient 调用顺序</strong><ol><li><b>get_or_start_scene(map_id, scene_id=None)</b><span>复用或启动 → SceneInstance</span></li><li><b>get_observation(instance_id, agent_id, modalities)</b><span>按实例读取初始观测</span></li><li><b>execute_action(instance_id, agent_id, action, args)</b><span>取得 ActionResult → 再次观测</span></li><li><b>stop_scene(instance_id)</b><span>按进程归属释放</span></li></ol></div>

`start_scene` 请求启动场景；`reset_scene` 请求软重置并返回当前的实例信息。先看 `SceneInstance.capabilities` 是否支持软重置。`health_check()` 只能说明服务可用，还不能证明相机就绪。

### 失败先查哪里 {#scenes-2}

保存返回的 `scene_instance_id`，并检查 `status`、`map_id`、`process_ownership`。停止或重置后用陈旧 ID，或启动程序路径有误时，先核对实例状态和配置，再考虑发送物理动作。


## 读取观测 {#observations}


移动前读取场景，动作后再取观测。请求的模态需要由当前实例支持。

### 契约与输出 {#observations-1}

`get_observation(scene_instance_id, agent_id, modalities) → Observation`。返回对象包含 `scene_instance_id`、`agent_id`、`modalities`、`data`。先根据实例能力和观测配置选择通道；位姿与图像具体编码取决于适配器和配置。

### 验证图像来源 {#observations-2}

检查 agent、场景、相机、请求模态和图像尺寸。测深应以原始 RGB 像素坐标及其配对深度为准。沿视线距离不等于水平距离，也不能证明目标身份。即使健康检查通过，空图、错误相机名或不支持的模态仍要从观测层排查。[检查记录](history.md#inspect-run)。


## 动作、回执与下一帧 {#actions}


物理技能会映射为规范动作。请求速度或转角不等于飞机最后实测移动量。

### 调用与回执 {#actions-1}

`execute_action(scene_instance_id, agent_id, action, args) → ActionResult`。`move_body` 使用机体系速度 `vx/vy/vz`（m/s）和 `duration`（秒）；`turn_relative` 使用 `yaw_deg`（度）。返回后检查 `ok`、`action`、`message`、`data` 和 `execution_state`。

### 确认效果 {#actions-2}

发出请求前核对 `supported_actions`；返回后用新观测检查效果。超时时设备可能已经移动，先查状态，不自动重发。对照[动作安全审查](policies.md#turn-limit)和[后端执行路径](connect-scene.md)。


## EnvClient v1 完整方法签名 {#api-signatures}

EnvClient 是 Protocol。实际对象可使用 SimulatorEnvClient(service, observation_profile=None)，其中 service 是已装配的模拟服务对象。

### start_scene

```python
start_scene(self, map_id: 'str', scene_id: 'str | None' = None) -> 'SceneInstance'
```

Request one scene instance for a configured map.

### get_or_start_scene

```python
get_or_start_scene(self, map_id: 'str', scene_id: 'str | None' = None) -> 'SceneInstance'
```

Reuse a running scene for the map, or start one when absent.

### stop_scene

```python
stop_scene(self, scene_instance_id: 'str') -> 'None'
```

Release a scene according to its recorded process ownership.

### reset_scene

```python
reset_scene(self, scene_instance_id: 'str') -> 'SceneInstance'
```

Soft-reset a scene and return its current instance description.

### health_check

```python
health_check(self) -> 'bool'
```

Return whether the environment service itself is available.

### get_observation

```python
get_observation(self, scene_instance_id: 'str', agent_id: 'str', modalities: 'list[str]') -> 'Observation'
```

Fetch canonical raw modalities for one agent in one scene.

### execute_action

```python
execute_action(self, scene_instance_id: 'str', agent_id: 'str', action: 'str', args: 'dict[str, Any]') -> 'ActionResult'
```

Execute one canonical primitive action.

| Parameter | 含义 |
|---|---|
| `map_id` | 配置地图标识；与场景实例 ID 分开 |
| `scene_id` | 可选场景选择；None 采用服务的默认选择 |
| `scene_instance_id` | 从 SceneInstance 返回的运行实例标识 |
| `agent_id` | 场景内载具或代理标识，必须匹配后端配置 |
| `modalities` | 所需原始模态列表，如 rgb、depth；先查实例能力 |
| `action` | 规范原子动作名称，由环境支持的动作集合决定 |
| `args` | 动作参数字典；字段、单位与坐标系随动作定义 |

## 返回对象的字段与默认值 {#return-fields}

### SceneInstance

| Field | Type | Default |
|---|---|---|
| `scene_instance_id` | `str` | `required` |
| `map_id` | `str` | `required` |
| `scene_id` | `str` | `required` |
| `machine_id` | `str` | `required` |
| `control_host` | `str` | `required` |
| `control_port` | `int` | `required` |
| `settings_path` | `str | None` | `required` |
| `process_id` | `int | None` | `required` |
| `status` | `str` | `required` |
| `process_ownership` | `str` | `'local'` |
| `remote_process_id` | `int | None` | `None` |
| `settings_sha256` | `str | None` | `None` |
| `capabilities` | `SceneCapabilities | None` | `None` |

### Observation

| Field | Type | Default |
|---|---|---|
| `scene_instance_id` | `str` | `required` |
| `agent_id` | `str` | `required` |
| `modalities` | `list[str]` | `required` |
| `data` | `dict[str, Any]` | `required` |

### ActionResult

| Field | Type | Default |
|---|---|---|
| `ok` | `bool` | `required` |
| `action` | `str` | `required` |
| `message` | `str` | `''` |
| `data` | `dict[str, Any]` | `dict()` |
| `execution_state` | `dict[str, Any]` | `dict()` |
