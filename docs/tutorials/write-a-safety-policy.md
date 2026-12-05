# 编写一条安全策略

在已有的离线航点插件上，加一条能明确验证的规则：调用参数中 `deny` 为真时拒绝读取。完整代码位于 `demos/plugin_extensions/policies/`。

1. 在 `module.json` 中用 `type: policy`、`name: safety`、`entrypoint: factory.py:safety` 声明角色。
2. 工厂通过关键字参数 `options` 和 `resources` 接收配置与资源，并返回策略对象。
3. 执行策略绑定该安全对象，在执行 handler 之前调用 `check(invocation)`。本例的实现如下。

```python
class Safety:
    def check(self, invocation):
        if invocation.args.get("deny"):
            raise ValueError("Rejected by example safety")

def safety(*, options, resources):
    return Safety()
```

运行同一个离线示例并比较两个结果。

```powershell
python demos/plugin_extensions/demo.py --output runs/policy-demo.json
$result = Get-Content runs/policy-demo.json -Raw | ConvertFrom-Json
$result.ordinary
$result.safety_rejected
```

普通读取返回航点编号；带拒绝参数的调用得到 `safety_rejected = True`。示例同时展示如何单独声明上下文、压缩与执行角色。真实 UAV 方案可以在本机插件配置文件中覆盖默认安全选项。[角色参考](../reference/policy-interfaces.md)
