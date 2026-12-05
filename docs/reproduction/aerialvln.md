# AerialVLN-S

从[官方 AirVLN 项目](https://github.com/AirVLN/AirVLN)取得 AerialVLN-S 划分文件和对应场景。示例数据根为 `.external_refs/AirVLN/DATA/data/aerialvln-s`，目录内应有 `val_seen.json` 等划分文件。将评测配置和 SSH 地图模板复制到自己的本机目录，填写服务器、场景程序、AirSim 模板、输出目录及模型配置路径。服务器上的输出根应设为实际数据盘的绝对路径。

在仓库根验证一个样本：

```powershell
python -m evaluation.benchmarks.aerial_vln.scripts.run_eval --validate-only --split val_seen --difficulties low --limit-per-difficulty 1
```

本次验证的 val_seen 文件包含 333 个 episode，文件 SHA-256 为 `29b52c9b7a5554376410f5d1d0631f563b29df730c20fb1b7adc23f36c004ac3`。查看返回的 `case_selection` 与 `execution_readiness`；这一步不启动远端场景。执行时用 `--config` 指向已填写的本机评测配置，去掉 `--validate-only`。全量实验时按实验协议设置 split 和每个难度的样本上限。

结果目录由命令输出的 `eval_dir` 确定。按 episode 对照实际轨迹、success、oracle success 与 nDTW，并按同一划分汇总。此次远端场景未连接，未测得新的全量指标。
