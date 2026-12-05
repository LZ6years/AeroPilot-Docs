# CLI、工作区与会话

从终端找到 Web 保存的地图，开始对话、接续会话并释放场景。

[![CLI、工作区与会话](assets/chapter-3.svg)](assets/chapter-3.svg)

读图，从左到右按每一行追踪。[查看原尺寸](assets/chapter-3.svg)

<details><summary>图中文字</summary><ul><li>共用配置 → Web 表单 → 地图 JSON → CLI 列出 ID</li><li>会话接续 → 终端对话 → /web → 浏览器接续</li><li>结束 → /quit → 释放终端 → map stop</li></ul></details>



## 交互式 CLI {#terminal}


从已激活环境的仓库根目录运行命令。

### 启动和对话 {#terminal-1}

`aeropilot map list` 列出个人地图。`aeropilot map start` 启动默认受管地图。`aeropilot chat` 接续活动场景，必要时启动默认地图。等场景就绪，记录会话和运行 ID，再输入指令。

### 接续与停止 {#terminal-2}

聊天中 `/web` 接续到浏览器，`/quit` 释放终端控制。`aeropilot map stop` 按进程归属关闭受管场景或释放外部连接。执行 `aeropilot status` 检查状态，再启动另一个场景。[默认选择来自哪里](terminal.md#web-cli)。


## Web 与 CLI 如何共用配置 {#web-cli}

**用户入口层。** 假设你已经在浏览器选好了 CityEnviron。起飞前就能检查终端是否看到同一张地图。

<div class="flow user"><strong>跟随一次保存操作</strong><ol><li><b>Web 表单</b><span>保存配置，并点击设为默认</span></li><li><b>Operator API</b><span>写入实际配置文件和本机默认选择</span></li><li><b>同一工作区的 CLI</b><span>列出已保存地图；chat 使用选中的默认项</span></li></ol></div>

1. 在已安装的仓库打开 `aeropilot web`。按照[首飞表单步骤](first-flight.md)保存模型和地图，并分别设为默认。
2. 在**同一个仓库**运行下面的检查。两个 ID 应与 Web 里的默认选择一致；两条文件检查都应输出 `True`。再到 CLI 的地图列表里找到相同地图 ID。

{{sample:wsCheck}}

3. `aeropilot chat` 会接续已有场景或启动默认场景。等连接就绪后再发送飞行指令，用 `aeropilot status` 查看会话状态。

表单保存表示配置已经写入。场景启动和收到第一张图，还需分别验证。若两端显示不一致，先核对仓库目录、本地服务、草稿是否保存，以及是否设为了默认。已有任务继续使用自己的冻结配置。[配置文件的位置](config-map.md) · [在总览里区分两种 API](index.md#index-3)。
