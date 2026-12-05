# 场景、本地地图与远端地图

分别核对本机与 SSH 场景的路径，直到收到第一帧观测。

[![场景、本地地图与远端地图](assets/chapter-14.svg)](assets/chapter-14.svg)

读图，从左到右按每一行追踪。[查看原尺寸](assets/chapter-14.svg)

<details><summary>图中文字</summary><ul><li>本机 → Windows EXE → 场景实例 → 首帧图像</li><li>远端 → SSH / Linux 路径 → 服务与隧道 → 首帧图像</li></ul></details>



## 准备 Unreal 场景 {#unreal-scene}


地图 JSON 无法替代缺少的场景程序。创建配置前，先找到可执行文件，确认 Unreal 场景包带有所需后端。

### Windows 场景目录 {#unreal-scene-1}

按[Windows 首飞](first-flight.md)下载两个分卷，从 `.001` 解压。在 `WindowsNoEditor` 下找到 `CityEnviron/Binaries/Win64/CityEnviron.exe`。盘符和父目录由用户选择。

<div class="flow environment"><strong>从磁盘目录对照配置</strong><ol><li><b>WindowsNoEditor</b><span>map.root 或 AEROPILOT_CITYENVIRON_ROOT</span></li><li><b>CityEnviron/Binaries/Win64/CityEnviron.exe</b><span>map.launch.windows</span></li><li><b>场景内的载具与相机</b><span>map.airsim.vehicle_name / camera_name</span></li></ol></div>

对实际可执行文件运行 `Test-Path` 检查是否存在，然后[创建地图](unreal-scene.md#local-map)。启动后再分别验证模拟器连接和图像采集。


## 创建本地地图 {#local-map}


要让已有模拟器后端加载另一张场景，可在个人地图目录创建配置。

### 从模板开始 {#local-map-1}

Web 地图表单选择 CityEnviron 模板，输入本机 ID `cityenviron_win64`，选择解压后的可执行文件。保存并设为默认。私有文件是 `configs/maps/cityenviron_win64.json`。模板中 `map.scene_id=cityenviron`，采用本地直连和受管启动。

{{sample:mapView}}

### 三个验收点 {#local-map-2}

**已保存：**`aeropilot map list` 可见该 ID。**已启动：**`aeropilot map start` 启动实例，用 `aeropilot status` 检查场景连接。**已取得观测：**工作台收到选定载具与相机的新图。其他场景需核对验证过的初始位姿（`position_m` 为 NED 米，`orientation_xyzw` 为单位四元数），不要照抄 CityEnviron 的坐标。


## 连接远端地图 {#ssh-map}


当场景程序和模拟器处于 Linux 主机时，使用 SSH 地图。CLI 与 Web 仍在本机工作区运行。

### 区分本机和远端路径 {#ssh-map-1}

参考[SSH 示例](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/maps/remote_ssh.json)。`map.connection` 选择 `remote` 和 `ssh_tunnel`；`map.ssh` 指定 SSH 主机、端口、用户和客户端上的密钥路径。`launch.linux_executable`、`remote_run_root` 与远端 settings 模板是 Linux 路径。替换示例主机和目录；私钥不写入公开配置或日志。

### 分段验证 {#ssh-map-2}

先检查 SSH 是否可连接和远端文件的执行权限。Web 保存后用 `map list` 确认 ID。获得启动该场景的条件后，再检查隧道与服务是否就绪、相机是否返回新观测。若能列出地图但场景不可用，先核对 Linux 路径是否被改成本机 Windows 路径。本模板是配置示例，本轮未远端实飞。


## 设备 SDK 扩展边界 {#devices}


图中的 Device SDK 表示扩展边界。本验收版提供仿真首飞路径和离线设备客户端示例，未验证真实无人机。

### 从窄接口开始 {#devices-1}

路线示例让客户端持有 SDK、命令 ID 和回执。阅读 [demos/route_skill](https://github.com/LZ6years/AeroPilot/tree/master/demos/route_skill)，执行 `python demos/route_skill/demo.py --route entrance courtyard`。输出中的 demo 模式表示没有驱动硬件。

### 何时才能称为已支持 {#devices-2}

需建立设备归属和命令去重机制，区分接受、完成和状态未知；核对单位、超时、取消及动作后证据。只有验证过的设备与配置才应给出对应实机步骤。[动作返回边界](interfaces.md#actions)。
