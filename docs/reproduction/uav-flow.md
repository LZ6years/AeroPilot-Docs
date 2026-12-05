# UAV-Flow

从[官方项目](https://github.com/buaa-colalab/UAV-Flow)准备 UAV-Flow-Eval 与所需的 UnrealZoo 场景。示例默认外部仓库目录为 `.external_refs/UAV-Flow/UAV-Flow-Eval`。在本机副本中将 `configs/maps/unrealcv_actor_control.example.json` 的场景根目录替换为实际 Collection 程序所在目录，并在评测配置中指定该副本。复制 eval 示例时同时核对地图 ID、UnrealCV 端口、模型、评判器和输出目录。

```powershell
python -m evaluation.benchmarks.uav_flow.scripts.run_manual_eval --preflight-only
python -m evaluation.benchmarks.uav_flow.scripts.run_manual_eval --classes Turn --max-cases 1 --env-path .env
```

预检仅检查外部评测依赖。第二条命令实际启动场景。使用 `--case-ids` 可指定精确样本，使用 `--all-cases` 清除示例选择限制。SR judge 由实验配置或 `--sr-judge` 单独启用，需要记录所用评判模型。

此前在主分支验证的实飞样本 `2025-03-30_11-49-14`（Turn）完成执行与计分，nDTW 为 **0.01944**。该次关闭 SR judge。检查 `eval_dir/summary.json` 的 `finalized_case_count`、`metrics` 和 `failure_counts`，再打开 `review.html` 对照轨迹。该数字只对应此前的单样本，本次论文分支验证只检查了数据加载。
