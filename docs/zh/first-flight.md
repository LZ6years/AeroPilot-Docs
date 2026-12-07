# Windows 首飞与工作台

准备场景，在工作台测试模型和地图，最后从终端发出第一条飞行指令。

克隆 AeroPilot 应用代码和下载其 Release 需要拥有私有代码仓库的访问权限。应用命令在代码仓库目录中执行。

[![Windows 首飞与工作台](assets/chapter-2.svg)](assets/chapter-2.svg)

读图，从左到右按每一行追踪。[查看原尺寸](assets/chapter-2.svg)

<details><summary>图中文字</summary><ul><li>准备场景 → 下载分卷 → 解压 .001 → 确认 EXE</li><li>配置工作台 → 保存模型 → 测试连接 → 设为默认</li><li>启动飞行 → 保存地图 → aeropilot chat → 观测和动作</li></ul></details>



## Windows 上的第一次飞行 {#first-flight}

**目标：**在 Web 工作台配置模型和 CityEnviron 地图，然后在终端让无人机起飞。除克隆仓库外，下列命令都从仓库根目录的 Conda PowerShell 执行。

### 1 · 准备场景 {#first-flight-1}

需要 64 位 Windows、能运行 Unreal 场景的 GPU、[Git](https://git-scm.com/downloads/win)、[Conda](https://www.anaconda.com/docs/getting-started/miniconda/install)、[7-Zip](https://www.7-zip.org/)。从源码构建工作台时，推荐 [Node.js 22.12+，自带 npm](https://nodejs.org/en/download)。模型服务需要支持图像输入和工具调用。

从 [AirSim Windows v1.8.1 发布页](https://github.com/microsoft/AirSim/releases/tag/v1.8.1-windows)下载 CityEnviron [分卷 1](https://github.com/microsoft/AirSim/releases/download/v1.8.1-windows/CityEnviron.zip.001) 和 [分卷 2](https://github.com/microsoft/AirSim/releases/download/v1.8.1-windows/CityEnviron.zip.002)。放在同一目录，用 7-Zip 从 `.001` 解压。可以把场景放在仓库外。

{{sample:paths}}

**检查：**能在磁盘上找到实际的 `CityEnviron.exe`。稍后 Web 的“启动文件”要填这份可执行文件的完整路径。

### 2 · 安装并打开工作台 {#first-flight-2}

先从准备存放仓库的父目录执行：

{{sample:install}}

**检查：**帮助中能看到 `chat`、`map` 和 `plugins`。保持环境激活，构建前端并打开本地工作台：

{{sample:web}}

下载的是已含前端的 Windows 包时，Python 安装完成后可以直接运行 `aeropilot web`。**检查：**浏览器显示本机工作台。研究主页和 Docs 是静态站点，本身不会启动本机服务。

### 3 · 添加模型和地图 {#first-flight-3}

1. 进入 **设置 → 模型 → 添加模型**。给配置文件取一个本机名字，填写服务商的模型 ID、基础 URL、协议和 API Key。保存、测试连接，再设为默认。收到文本回复说明服务基本可达。
2. 打开**地图配置**，选择 CityEnviron 模板并新增地图。ID 填 `cityenviron_win64`。在**连接与启动**保留本地、受管启动，填入 `CityEnviron.exe` 的完整路径。保存并设为默认。

![模型页示例，标出模型 ID、基础 URL 和凭据字段](assets/web-model-setup.png)

![地图页示例，标出启动文件和保存按钮](assets/web-map-setup.png)

**检查：**默认项指向刚保存的模型和地图。保存地图只写入配置，启动场景发生在后面的步骤。参见[文件位置与 ID 的区别](config-map.md)。

### 4 · 输入第一条指令 {#first-flight-4}

回到已激活环境的终端：

{{sample:flight}}

等待场景就绪，再输入 **“原地起飞，上升约一米后悬停。”** 记下会话和运行 ID，把动作回执与之后的观测放在一起看，判断飞机实际做了什么。模型连接测试本身无法证明飞行能力。

`/quit` 释放终端控制。若要先检查状态、再关闭本次受管场景：

{{sample:status}}

模型测试失败，先检查服务商的模型 ID、URL 和协议；场景迟迟未就绪，先检查启动文件与默认地图。[这些设置写到了哪里？](config-map.md)

## Web 工作台 {#workbench}


使用浏览器保存配置、启用模块和检查回执。CLI 与 Web 共用本机 Operator API。

### 保存模型和地图 {#workbench-1}

在设置 → 模型中填写服务商的模型 ID、URL、协议及 Key。保存、测试并设为默认。文本回复用于验证连接。

![模型表单](assets/web-model-setup.png)

在「设置 → 环境」中打开「管理地图」，选择 CityEnviron 模板。填写本机 ID 和解压后的场景启动文件，保存并设为默认。保存这一步只写入配置。「起点来源 → 模拟器默认出生点」使用场景自己的初始位置；需要指定位置和朝向时再选择「指定初始位姿」。默认出生点发生碰撞时，先配置无碰撞的自定义起点，再重新连接。

![地图表单](assets/web-map-setup.png)

### 验证修改 {#workbench-2}

在模块配置中修改开关，校验并保存新版本。新任务采用该版本。刷新 Web，再[从 CLI 查看同一状态](manifest.md#toggle-plugin)。要检查已经开始的任务，看[运行记录里的调用与回执](history.md#inspect-run)。

### 管理已保存的配置与存储 {#workbench-3}

模型卡片显示服务信息和当前默认项。打开卡片后可查看连接详情、编辑或测试连接。地图管理将编辑、复制、导出和删除放在一起。模块配置有独立的设置入口，原「高级设置」地址会跳转到这里。

「设置 → 数据与存储」显示工作台根目录、运行和配置文件位置、目录占用及磁盘可用空间。复制根目录路径即可找到文件。页面约每 10 秒刷新，目录统计最多每分钟执行一次。删除已保存对象前，先看[删除范围与文件归属](history.md#storage)。
