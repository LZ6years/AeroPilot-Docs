# 五层架构与一次飞行

找到工具、工作台和模拟器各自的位置，再沿一条指令看到下一次观测。

<span id="index"></span>

点图中的功能块，或使用下方同名链接。Web 和 CLI 通过 Operator API 访问工作台；运行时通过 EnvClient 连接环境。

<div class="map-hotspots"><img src="assets/framework.png" width="5600" height="2000" alt="五层架构图"><a href="first-flight/#workbench" title="用户入口" aria-label="用户入口" style="left:0.893%;top:2.500%;width:11.429%;height:88.000%"></a><a href="model/" title="模型" aria-label="模型" style="left:13.929%;top:14.500%;width:35.357%;height:10.000%"></a><a href="model/#decision" title="AgentLoop" aria-label="AgentLoop" style="left:13.929%;top:28.500%;width:17.857%;height:24.000%"></a><a href="history/" title="交互历史" aria-label="交互历史" style="left:32.500%;top:28.500%;width:17.679%;height:24.000%"></a><a href="skills/" title="技能" aria-label="技能" style="left:14.821%;top:65.000%;width:10.714%;height:24.500%"></a><a href="context/" title="上下文" aria-label="上下文" style="left:27.143%;top:65.000%;width:10.893%;height:24.500%"></a><a href="policies/" title="策略" aria-label="策略" style="left:38.571%;top:65.000%;width:10.714%;height:24.500%"></a><a href="manifest/#plugins-json" title="JSON 装配" aria-label="JSON 装配" style="left:13.929%;top:91.000%;width:36.071%;height:6.500%"></a><a href="interfaces/" title="统一接口" aria-label="统一接口" style="left:51.964%;top:2.500%;width:14.821%;height:93.500%"></a><a href="connect-scene/" title="环境适配" aria-label="环境适配" style="left:67.857%;top:2.500%;width:14.643%;height:93.500%"></a><a href="unreal-scene/" title="运行环境" aria-label="运行环境" style="left:83.750%;top:2.500%;width:15.179%;height:93.500%"></a></div>

[查看原尺寸架构图](assets/framework.png)

**我要飞一次** → [Windows 首飞](first-flight.md)　 **我要添加工具** → [从零添加 skill](skills.md#new-skill)　 **我要换地图或接环境** → [判断该改配置还是写后端](connect-scene.md)

### 1. 用户入口 {#index-1}

配置工作台、开始飞行或按数据集评测。

[Web 工作台](first-flight.md#workbench) · [交互式 CLI](terminal.md) · [共用配置](terminal.md#web-cli) · [评测 Runner](runner.md)

### 2. Agent 与可插拔模块 {#index-2}

按目标选择：新增可调用能力、向模型提供信息，或修改调用规则。

[模型](model.md) · [决策循环](model.md#decision) · [交互历史](history.md) · [Skills · 技能](skills.md) · [Context · 上下文](context.md) · [可见任务进度](context.md#state-view) · [Policy · 调用规则](policies.md) · [模块声明](manifest.md) · [运行配置](manifest.md#plugins-json)

### 3. 统一接口 {#index-3}

看清两类接口的调用方，再读场景、观测与动作契约。

[选哪个接口？](interfaces.md) · [场景](interfaces.md#scenes) · [观测](interfaces.md#observations) · [动作](interfaces.md#actions)

### 4. 环境适配 {#index-4}

沿动作追踪到已有适配器，或定位新增协议所需的实现。

[后端对照](connect-scene.md) · [AirSim](connect-scene.md#airsim) · [UnrealCV](connect-scene.md#unrealcv) · [新增协议](backend.md)

### 5. 运行环境 {#index-5}

定位实际运行的场景与相机。设备 SDK 是扩展方向。

[场景程序](unreal-scene.md) · [本地地图](unreal-scene.md#local-map) · [SSH 远端地图](unreal-scene.md#ssh-map) · [设备 SDK](unreal-scene.md#devices)

### 沿时间线看一次指令 {#index-6}

[一次飞行指令如何执行](index.md#instruction) · [配置索引](config-map.md) · [按现象排查](config-map.md#diagnose)

## 一次飞行指令如何执行 {#instruction}


一次任务从指令和场景开始。沿下图找到每个事件进入的组件。

[![运行顺序与开发者入口](assets/system-overview.svg)](assets/system-overview.svg)

### 读一次真实调用 {#instruction-1}

遮阳伞案例 D02 测得目标像素沿视线方向距离为 6.2 米。D03 请求 `uav.move_body`，以 `vy=-1 m/s` 横移 `1.5 s`。运行时审查物理调用，环境返回位置更新回执。D04 根据新观测检查伞与店面的空隙。

[查看 D03](https://lz6years.github.io/AeroPilot-Docs/?lang=zh&case=umbrella&t=7.36#episode)。检查自己的飞行时，从 [run ID](history.md#inspect-run) 查起。
