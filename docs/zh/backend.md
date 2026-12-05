# 接入新模拟器协议

将场景、观测和动作契约接入新协议，逐项验证能力。

[![接入新模拟器协议](assets/chapter-13.svg)](assets/chapter-13.svg)

读图，从左到右按每一行追踪。[查看原尺寸](assets/chapter-13.svg)

<details><summary>图中文字</summary><ul><li>注册后端 → 协议标识 → 分派与适配 → 能力清单</li><li>验证 → 创建场景实例 → 检查观测 → 动作与清理</li></ul></details>



## 新增后端协议 {#backend}


当场景使用尚未注册的通信协议时才新增后端。如果协议已经支持，只是换地图，应先[创建地图配置](unreal-scene.md#local-map)。

### 接入边界 {#backend-1}

`src/sim_server/backends/base.py` 中的 `SimulationBackend` 定义实现契约。实现探测和能力描述、启动/停止/重置、观测采集与动作分发。参考已有 AirSim/UnrealCV 注册，在 `BackendRegistry` 中为唯一协议名注册工厂，地图的 `map.control.protocol` 使用同一键。[注册表与现有后端](https://github.com/LZ6years/AeroPilot/tree/master/src/sim_server/backends)。

### 接入验收顺序 {#backend-2}

使用隔离场景或假传输层。依次验证关闭时的进程归属、实例 ID 和支持的模态，再验证一条确定性动作、回执及后续观测。在适配层检查单位和坐标转换。测试端点不可达、不支持动作与结果未知的超时，不能自动重发物理指令。运行时和评测器仍使用[公共接口](interfaces.md)。
