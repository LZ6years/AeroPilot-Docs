# 开发一个航点进度插件

本例无需模型和模拟器。从仓库根目录运行，源文件位于 `demos/plugin_extensions/feature/`。

## 1. 声明一个可读工具

打开该目录的 `module.json`。模块 ID 是 `example.progress`。下面是读取工具的完整声明项，放在模块的 `contributions` 数组中。

```json
{
  "id": "read",
  "type": "skill",
  "name": "route.read",
  "profile": "read",
  "description": "Read route position.",
  "entrypoint": "handler.py:read",
  "input_schema": {"type": "object"}
}
```

用户在配置中启停的是 `read`，调用工具时使用 `route.read`。模块需要同时声明 `schema_version: 1` 和 `api_version: 1`。

## 2. 共享本次任务的进度

查看同目录 `handler.py`。进度服务由 `call.resources.acquire` 对应的模块资源持有。读取 handler 接受一个 `SkillInvocation`，通过 `SkillResult.data` 返回 `waypoint_index`。写入工具 `route.advance` 将进度加一，再通过 `call.skills.call("route.read", {})` 验证新值。组合调用会留下父子调用记录。

## 3. 让模型看到进度

在 `advance` 的声明中找到 `state_views`。它以 `route_progress` 为键，指定 `handler.py:state` 提供状态，并向 `model` 和 `report` 发布。工具结果表示刚刚完成的一次调用，状态视图提供本轮模型请求需要的当前进度。

## 4. 运行并检查

```powershell
python demos/plugin_extensions/demo.py --output runs/extensions.json
$result = Get-Content runs/extensions.json -Raw | ConvertFrom-Json
$result.ordinary
$result.composite.child
$result.model_messages
```

第一次读取应得到 `waypoint_index = 0`，推进后得到 `1`。模型消息中应出现 `route_progress` 和更新后的值。将模块复制到自己的插件目录时，给模块分配独立 ID，并从已安装的发现目录加载。[模块字段参考](../reference/plugin-manifest.md)
