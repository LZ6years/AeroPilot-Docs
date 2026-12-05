# 修改插件配置

终端、Web 模块页和手工编辑都修改仓库根目录下的 `configs/plugins.json`。在激活的环境中列出模块，停用或重新启用一个技能：

```powershell
aeropilot plugins list
aeropilot plugins disable skills.ask_user
aeropilot plugins enable skills.ask_user
```

默认使用像素深度与地点记忆。主动向用户提问、视觉定位、普通地图上下文贡献项和历史压缩默认关闭。关闭提问后仍能在 CLI 和 Web 输入飞行指令。

普通开关只需改模块的 `enabled`。下面展示修改只读并发数的片段，请合入现有 `modules` 并保留其他模块。

```json
{
  "modules": {
    "policies.uav_execution": {
      "contributions": {
        "execution": {"options": {"read_only": {"max_workers": 2}}}
      }
    }
  }
}
```

从仓库根目录检查生效参数和启用入口。

```powershell
python -m src.core.plugins --config configs/plugins.json --check-contracts
```

| 目的 | 操作 |
|---|---|
| 加入已安装的模块 | 在 `modules` 下加入模块 ID 并设 `enabled: true`。 |
| 停用一个模块 | 在该模块上设 `enabled: false`。 |
| 仅停用一个工具 | 在模块的 `contributions` 下用贡献项 ID 设 `enabled: false`。 |
| 调整参数 | 修改模块或贡献项相应层级的 `options`。选项按模块声明校验。 |
| 删除本地覆盖 | 删除本地字段，重新检查模块声明的默认值。 |

保存后创建新对话，检查运行记录中的配置版本。已有运行使用冻结的配置。工作台发现编辑期间文件已改变时会要求重新加载。

## 替换工具或 Policy

以 `route.read` 为例，先在原模块关闭贡献项 `read`，再启用提供相同公开工具名的模块。下面是运行配置中的 `modules` 片段，完整可运行例子位于 `demos/plugin_extensions/demo.py`。

```json
{
  "example.progress": {
    "enabled": true,
    "contributions": {"read": {"enabled": false}}
  },
  "example.replacement": {"enabled": true},
  "example.policies": {"enabled": true}
}
```

运行[航点教程](../tutorials/build-a-route-plugin.md)中的命令，查看 `replacement.child.implementation`，应为 `external`。调用方仍使用 `route.advance`，它内部发起的读取交给新的实现。

替换 Policy 时使用相同流程，按角色检查唯一的启用实现。保存并应用到新任务后，先用已知允许与拒绝的输入检查行为，再进行真实飞行。
