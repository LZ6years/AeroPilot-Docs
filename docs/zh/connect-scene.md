# AirSim 与 UnrealCV

追踪同一移动请求的两条适配路径，判断只换地图是否足够。

[![AirSim 与 UnrealCV](assets/chapter-12.svg)](assets/chapter-12.svg)

读图，从左到右按每一行追踪。[查看原尺寸](assets/chapter-12.svg)

<details><summary>图中文字</summary><ul><li>AirSim → uav.move_body → 控制器与车辆 → 速度或位姿</li><li>UnrealCV → uav.move_body → 相机或 actor → 目标位姿</li></ul></details>



## 连接一个仿真环境 {#connect-scene}

**统一接口 → 后端适配 → 环境。** 先区分两类任务：给已有后端换一张地图，还是让系统理解一种新协议。

<div class="flow environment"><strong>从地图配置到一次观测</strong><ol><li><b>地图配置</b><span>场景 ID · 启动文件 · 启动方式 · 控制协议</span></li><li><b>EnvClient</b><span>启动场景 → 取得场景实例标识</span></li><li><b>后端适配器</b><span>翻译为 AirSim 或 UnrealCV 请求</span></li><li><b>场景</b><span>返回动作反馈与所请求的观测</span></li></ol></div>

### 已支持后端上的新地图 {#connect-scene-1}

以 [CityEnviron 模板](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/maps/cityenviron_win64.json) 为例，按照 [Windows 首飞](first-flight.md)在 Web 新建个人地图。`map.root` 和 `map.launch.windows` 用来定位可执行程序；`map.control.protocol` 选择 AirSim；`map.airsim.vehicle_name` 与 `camera_name` 指定车辆和相机。名称应与场景实际提供的资源一致，换地图不能照抄旧相机或初始位姿来代替验证。

保存该配置后，在 PowerShell 检查实际文件：

{{sample:mapView}}

核对地图 ID、可执行程序和相机。然后确认 CLI 能看到该地图，并查看会话状态：

{{sample:sceneCheck}}

设为默认后，执行 `aeropilot map start` 启动受管场景。先确认工作台显示场景就绪并收到对应观测，再发送动作指令。结束后执行 `aeropilot map stop` 关闭受管场景。如果地图已保存但场景迟迟未就绪，优先检查可执行文件、协议和相机。

### 新增一种后端协议 {#connect-scene-2}

新增地图 JSON 可以描述现有适配器支持的场景；对于新协议，还需要在后端实现动作与观测的转换，并接入模拟器服务。上层仍使用[统一环境接口](interfaces.md)。分别验证场景生命周期、观测格式和动作回执；服务健康检查不能代替摄像机图像或动作执行验证。

[五层图](index.md#index-5)里的 Device SDK 表示一种可能的扩展，本指南没有提供经过实机飞行验证的设备步骤。

### 同一个动作的两条适配路径 {#connect-scene-3}
<div class="flow environment alternatives"><strong>uav.move_body → 规范动作 move_body</strong><ol><li><b>AirSim 路径</b><span>AirSim 后端 → 所选控制策略 → 机体系速度命令或位姿更新</span></li><li><b>UnrealCV 路径</b><span>UnrealCV 后端 → 相机/actor 控制器 → 更新目标位姿</span></li><li><b>核对</b><span>同一实例与 agent 的 ActionResult 及下一张 Observation</span></li></ol></div>

对照 [AirSim](connect-scene.md#airsim)、[UnrealCV](connect-scene.md#unrealcv) 和[新增后端验收步骤](backend.md)。

## AirSim 适配器 {#airsim}


场景提供与配置匹配的 AirSim 端点时选择此后端。显式选择控制策略：运动学相机和受控多旋翼的运动语义不同。

### 连接 CityEnviron 的载具 {#airsim-1}

CityEnviron 模板使用 `map.control.protocol=airsim`、`map.airsim.mode=Multirotor` 和 `control_strategy=paused_multirotor`。场景设置应提供载具 `Drone1` 与相机 `front_center`。核对图像尺寸和 NED 初始位姿。[本地地图设置](unreal-scene.md#local-map)。

### 追踪动作并验证结果 {#airsim-2}

运行时传递带机体系速度和时长的 `move_body`，AirSim 按策略选择控制器。多旋翼动作实现会调用 `moveByVelocityBodyFrameAsync`；运动学策略则更新位姿。对照实例能力、动作回执和后续位姿/RGB。若 RPC 可达但图像为空，优先查载具与相机。[AirSim 控制器源码](https://github.com/LZ6years/AeroPilot/tree/master/src/adapters/airsim)。


## UnrealCV 适配器 {#unrealcv}


场景启用了 UnrealCV 服务时选此后端。它通过相机或 actor 位姿控制，执行语义与多旋翼不同。

### 确认端点和控制对象 {#unrealcv-1}

[UnrealZoo 模板](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/maps/unrealzoo_collection.json)选择 `map.control.protocol=unrealcv`。UnrealCV 段含主机、端口 9010、相机 ID 0、256×256 分辨率和 90° 视场。这些是模板值，需按场景核对。默认控制相机；`control_target` 指定 actor 时使用 actor 控制。

### 看同一个移动请求 {#unrealcv-2}

对 `move_body`，后端读取规范速度/时长，交给 UAV 适配器。相机模式通过 UnrealCV 命令读写 `/camera/<id>` 的位置和旋转。声明的动作包含 `move_body`、`turn_relative`、`set_pose`，并报告 `requires_takeoff=false`。用新位姿和图像检查被移动的是目标相机；位置更新回执不能单独证明任务达成。[后端分发源码](https://github.com/LZ6years/AeroPilot/blob/master/src/sim_server/backends/unrealcv_backend.py)。
