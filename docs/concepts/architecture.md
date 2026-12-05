# 软件架构

![入口、本机服务、运行时与环境接口](../assets/figures/architecture.svg)

CLI 与浏览器都通过 Operator API 管理对话、模型和地图。SessionManager 将一个场景交给专属 worker，RuntimeFactory 为任务装配 Agent、模型、已启用技能与环境客户端。AgentLoop 组织模型决策和工具回执，环境适配器负责把调用转换为仿真协议。

![文件保存、校验和运行冻结](../assets/figures/configuration.svg)

模型客户端只接收本次任务的连接配置。插件声明来自已安装模块，`configs/plugins.json` 决定日常启用项。任务启动时冻结实际配置。想增加工具从[模块清单](../reference/plugin-manifest.md)入手，接入新的仿真适配器可查[环境接口](../reference/env-client.md)。

## 一次飞行中的决策循环

![方法图](../assets/figures/method.png)

指令进入会话后，当前位姿、传感器观测与历史交互共同形成模型输入。模型可以先查询深度，也可以请求物理动作。执行策略决定本轮允许的调用组合，安全策略检查动作；执行完成后，工具结果和新的观测进入下一轮。

在“降落在狗的前方”的案例中，深度查询帮助估计接近距离；横移后取得的新图像帮助判断狗的朝向。图中还保留了两个失败案例，便于区分动作已执行和目标是否达成。

![三个 UAV-Flow 案例](../assets/figures/uav-flow.png)

![同一会话的终端和网页时序](../assets/figures/session.svg)

会话事件流传递历史和状态，控制连接单独续租。终端和网页可同时观察，只有取得控制的客户端能发动作。
