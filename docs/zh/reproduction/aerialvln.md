# AerialVLN-S：路线评测

按顺序完成八步。全部命令在[固定论文版本](index.md#version)根目录执行，先完成[客户端环境](environment.md)。

## 1. 确认版本与评测设置 {#version}

```powershell
git rev-parse HEAD
python -m evaluation.benchmarks.aerial_vln.scripts.run_eval --help
```

Table 2 使用 `aerialvln-s` 的 `val_seen` 和 `val_unseen`。覆盖 low、medium、high 全部难度；各 split 分别汇总。

## 2. 下载并检查资源 {#data}

从 [AirVLN 官方项目](https://github.com/AirVLN/AirVLN)的 Dataset / Environment 说明下载 AerialVLN-S 数据及对应 AirSim 场景，按其解压要求合并分卷。在本机把 split 文件放在同一数据根：

```text
D:/PaperData/aerialvln-s/
  val_seen.json
  val_unseen.json
```

```powershell
$datasetRoot = 'D:/PaperData/aerialvln-s'
Get-FileHash "$datasetRoot/val_seen.json" -Algorithm SHA256
```

本机已验证 val_seen 有 333 个 episode，SHA-256 为 `29b52c9b7a5554376410f5d1d0631f563b29df730c20fb1b7adc23f36c004ac3`；val_unseen 有 531 个，SHA-256 为 `e364ca423fa27422857e101ad3705f6b14dbdac5c7e49bbeafee3d5ab2ed7504`。自己的文件若不同，先核对数据版本。下载的场景还需放到实际运行 UE 的主机。

## 3. 创建评测和地图配置 {#config}

```powershell
Copy-Item evaluation/benchmarks/aerial_vln/configs/aerial_vln_s_val_seen_full.example.json aerial-eval.local
Copy-Item configs/maps/aerial_vln_s_remote.example.json aerial-maps.local
```

编辑 `aerial-eval.local`。表中路径是示例，改成自己的实际路径；JSON 中使用正斜线或转义反斜线。

| 字段 | 取值与作用 |
|---|---|
| dataset_root | D:/PaperData/aerialvln-s; 包含划分 JSON 的目录 |
| dataset_family / split | aerialvln-s / val_seen；命令行可覆盖 split |
| expected_split_sha256 | 当前划分的文件指纹；初次检查可填 null；切换 split 时更新 |
| difficulties / limit_per_difficulty | [low,medium,high] / null，选择完整划分 |
| map_config_path | aerial-maps.local |
| scene_map | 数据中的环境编号 → 地图目录 ID，例如 "2" → "airvln_remote_env_2" |
| env_path / context_config_path | .env / paper-context.local |
| output_dir / run_root | outputs/paper/aerial/evaluation / outputs/paper/aerial/runs |
| execution_mode | managed 受管启动场景；attach 连接已准备好的外部场景 |
| shutdown_policy / save_artifacts | hover / true |

在 `aerial-maps.local` 为每张需要的地图填写 `ssh.host/user/key_path`、`launch.linux_executable`、`launch.remote_run_root` 和 AirSim settings 模板。`scene_map` 的值必须匹配地图目录中的 `map_id`。远端 Linux 路径保留 Linux 写法；`remote_run_root` 改为远端数据盘绝对路径。

如果在场景所在 Linux 主机运行客户端，可改从 `configs/maps/aerial_vln_linux_local.example.json` 创建目录，按同一 map_id 映射。

## 4. 检查数据和地图覆盖 {#validate}

```powershell
python -m evaluation.benchmarks.aerial_vln.scripts.run_eval --config aerial-eval.local --split val_seen --difficulties low --limit-per-difficulty 1 --validate-only
```

读取 `dataset_provenance`、`case_selection` 和 `execution_readiness`。保存输出的选择清单；预检不发起模型调用或 SSH 场景启动。场景映射缺失时先补地图目录。

## 5. 检查场景与首帧 {#scene}

对预检选中案例的地图 ID 执行，替换下例 `airvln_remote_env_2`。该命令会启动实际场景并获取观测。

```powershell
flyagent observation-smoke-test --config aerial-maps.local --map-id airvln_remote_env_2 --env-path .env --run-root outputs/paper/aerial/connection --save-artifacts
```

检查运行目录中的 RGB、depth、地图快照和观测记录。SSH 可连、进程启动、首帧可读分别检查；黑屏或相机名错误先修场景与 settings。

## 6. 跑一个 episode {#single}

```powershell
python -m evaluation.benchmarks.aerial_vln.scripts.run_eval --config aerial-eval.local --split val_seen --difficulties low --limit-per-difficulty 1 --max-cases 1 --eval-id aerial-single
```

这是指定 split、难度和数量的确定性选择。实际 episode ID 以第 4 步清单为准，执行后核对相同 ID。需要精确筛某个 ID 时，此 runner 没有 `--case-ids` 参数；不要套用 TravelUAV 的参数。

## 7. 运行论文完整划分 {#full}

```powershell
python -m evaluation.benchmarks.aerial_vln.scripts.run_eval --config aerial-eval.local --split val_seen --difficulties low,medium,high --all-per-difficulty --eval-id aerial-seen-full
python -m evaluation.benchmarks.aerial_vln.scripts.run_eval --config aerial-eval.local --split val_unseen --difficulties low,medium,high --all-per-difficulty --eval-id aerial-unseen-full
```

切换 split 时同步更新 expected_split_sha256。完整运行去掉 `--max-cases` 和单例数量限制，保留选中 ID 清单、有效配置及运行结果。

## 8. 读取输出与核对 Table 2 {#results}

从命令返回的 `eval_dir` 打开 `summary.json`；逐案例查看 `cases/<episode_id>/metrics.json`、`case_result.json` 和 `review.html`。固定评分代码使用 XY 水平 NE、20 m 阈值，输出 `success`、`oracle_success`、`ndtw`、`sdtw`。Table 2 报告 SR、OSR、SDTW 的百分数和 NE 米数。用[结果核对页](results.md#tables)检查分母及未完成样本。
