# TravelUAV

准备[官方项目](https://github.com/buaa-colalab/TravelUAV)、[轨迹数据](https://huggingface.co/datasets/wangxiangyu0814/TravelUAV)和[仿真场景](https://huggingface.co/datasets/wangxiangyu0814/TravelUAV_env)。若使用原始元数据，在仓库根运行 `python -m evaluation.benchmarks.travel_uav.scripts.build_index --help`，依次提供数据根、seen/unseen split、spawn areas 和输出文件。

示例默认读取 `.external_refs/TravelUAV/data/travel_uav_index.json`。验证单个 easy 样本：

```powershell
python -m evaluation.benchmarks.travel_uav.scripts.run_eval --config evaluation/benchmarks/travel_uav/configs/travel_uav_test_seen_quick.example.json --difficulties easy --limit-per-difficulty 1 --validate-only
```

本次索引 SHA-256 为 `8a2dbe59a182774f147869269a4a612546031498d5e40fac0697227412152e87`。test_seen 划分包含 1418 个 episode；以上命令只选一个。用本机的评测配置设置地图、模型、运行与输出根，再移除 `--validate-only` 执行。全量时按实验协议选择 difficulty，使用 `--all-per-difficulty`。另外两个划分各有独立的 quick 示例。

核对选择清单、最终距离、成功与 oracle success，保留官方目标和停止判据。本次只验证了样本选择及地图关联；远端仿真服务未连通。
