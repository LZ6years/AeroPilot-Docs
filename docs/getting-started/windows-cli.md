# 从一条指令开始飞行

在 Windows 终端连接模拟器，输入第一条飞行指令，再从工作台查看动作回执和观测。

> **开始之前**
>
> 准备 64 位 Windows、可运行 Unreal 场景的 GPU、Conda、一个可启动的 CityEnviron 场景包，以及一个支持图像输入和工具调用的模型端点。场景需要提供 `CityEnviron/Binaries/Win64/CityEnviron.exe`。从微软的 [AirSim Windows 1.8.1 发布页](https://github.com/microsoft/AirSim/releases/tag/v1.8.1-windows)下载 [CityEnviron 第一分卷](https://github.com/microsoft/AirSim/releases/download/v1.8.1-windows/CityEnviron.zip.001) 和 [第二分卷](https://github.com/microsoft/AirSim/releases/download/v1.8.1-windows/CityEnviron.zip.002)，在同一目录用 7-Zip 从第一分卷解压。网页配置地图时，在“启动文件”选择上述可执行程序。

## 安装与验证

在仓库根目录打开已初始化 Conda 的 PowerShell。

```powershell
conda create -n aeropilot python=3.10 pip -y
conda activate aeropilot
.\tools\deployment\install_windows.ps1
aeropilot --help
```

安装脚本先准备 NumPy 和 msgpack，再用 `--no-build-isolation` 安装 AirSim。最后注册项目入口并检查关键依赖。下一次使用只需激活环境。

## 在网页中配置

打开[本机 Web 工作台](web-workbench.md#open-workbench)。依次[添加模型](web-workbench.md#add-model)、[从模板创建 CityEnviron 地图](web-workbench.md#create-map)，并各自设为默认。工作台的“启动文件”填写解压后的完整 `.exe` 路径。模型测试成功表示文本服务已连接，地图保存成功表示配置已写入本机。

## 输入第一条指令

回到已激活环境的终端，运行 `aeropilot chat`。终端显示地图、会话和运行 ID。等待场景就绪后输入“原地起飞，上升约一米后悬停”。查看动作回执及下一帧观测，再输入“保持高度，向前缓慢飞行约一米”。

`/quit` 释放终端控制。要关闭本次受管场景，执行 `aeropilot map stop`。要查看连接状态，执行 `aeropilot status`。首次使用遇到错误时，先核对模型探针和场景可执行文件，再查看运行目录的工作台事件。[检查飞行](../how-to/inspect-a-flight.md)

无需模型或场景的开发检查可以从[航点插件教程](../tutorials/build-a-route-plugin.md)开始。
