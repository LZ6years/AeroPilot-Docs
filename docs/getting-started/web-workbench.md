# Web 工作台

工作台运行在本机。它与终端共用模型、地图和会话；GitHub Pages 提供使用文档。

<a id="open-workbench"></a>

## 打开工作台

从源码安装时，在已激活的 Conda 环境中打开仓库根目录。首次运行前构建网页，推荐 Node.js 22.12+。

```powershell
Push-Location frontend
npm.cmd ci
npm.cmd run build
Pop-Location
aeropilot web
```

使用带有预构建网页的 Windows 包时，完成 Python 安装后直接运行 `aeropilot web`。如果服务曾在构建网页前启动，先关闭活动场景，再运行 `aeropilot service stop` 并重新打开 Web。

<a id="add-model"></a>

## 添加模型

进入 **设置 → 模型 → 添加模型**。以下截图使用虚构的服务地址和模型名；请填写自己的服务信息。

![模型表单，编号标出模型 ID、基础 URL 和 API 密钥](../assets/figures/web-model-setup.png)

| 表单项 | 填写方法 |
|---|---|
| 配置文件名、显示名称 | 文件名可以用 `first-flight`，显示名称可以用“首飞模型”。两者用于本机识别这份配置。 |
| ① 模型 ID | 填服务商提供的准确标识。首飞需要模型支持图像输入和工具调用。 |
| ② 基础 URL、协议 | 填服务商的 API 基础地址，并按它支持的接口选择 Chat Completions 或 Responses。截图中的示例地址不可用于连接测试。 |
| ③ API 密钥 | 填该端点的凭据。网页输入框隐藏字符，本机模型 JSON 保存密钥。 |

点击 **保存模型**，在模型列表点击 **测试连接**；收到响应后点击 **设为默认**。测试连接发送的是文本请求，实际飞行才会用到图像和工具。

<a id="create-map"></a>

## 创建地图

1. 打开地图配置页，在 **地图模板** 下拉框选择 `cityenviron_win64`，点击 **新增地图**。
2. 在 **基本信息** 填地图 ID `cityenviron_win64` 和显示名称。模板生成的草稿需要手动填 ID；保留模板的场景 ID 和 AirSim 协议。
3. 进入 **连接与启动**，保留 **Local** 和 **受管启动**。在 **① 启动文件** 输入完整的 CityEnviron 可执行文件路径，或用“选择文件”找到该程序。
4. 点击 **② 保存配置**，返回地图列表后点 **设为默认**。保存不会启动模拟器；首次飞行时才会尝试启动并连接。

![地图表单，编号标出 Windows 启动文件与保存配置](../assets/figures/web-map-setup.png)

例如，若场景解压在 `D:\Scenes\CityEnviron\WindowsNoEditor`，启动文件应为：

```text
D:\Scenes\CityEnviron\WindowsNoEditor\CityEnviron\Binaries\Win64\CityEnviron.exe
```

模型与地图分别保存在 Git 忽略的 `configs/models/` 和 `configs/maps/`。CLI 读取网页保存的默认选择。手工编辑格式见[配置参考](../reference/configuration.md)。

<a id="continue-flight"></a>

## 接续飞行

回到激活了项目环境的 PowerShell，运行 `aeropilot chat` 开始首飞。在终端对话里输入 `/web`，终端会释放控制，浏览器进入同一次飞行。点击 **取得控制权** 后继续发指令。单独打开 Web 时也可以先观察原会话；断连造成的暂停需要显式恢复。

![终端交接到浏览器后提交第三条指令的真实界面](../assets/figures/workbench-flight.gif)
