# TravelUAV：目标导航

在[固定版本](index.md#version)根目录执行，先完成[环境准备](environment.md)。Table 3 的 AeroPilot 使用 Test Seen 与前视 RGB。

## 1. 确认版本与命令 {#version}

```powershell
git rev-parse HEAD
python -m evaluation.benchmarks.travel_uav.scripts.run_eval --help
python -m evaluation.benchmarks.travel_uav.scripts.build_index --help
```

## 2. 下载资源并生成索引 {#data}

通过 [TravelUAV 官方项目](https://github.com/buaa-colalab/TravelUAV)获取任务格式说明；下载[轨迹数据](https://huggingface.co/datasets/wangxiangyu0814/TravelUAV)及[场景程序](https://huggingface.co/datasets/wangxiangyu0814/TravelUAV_env)。保留官方 split、spawn-area 文件及目录关系。

下面四个输入变量填下载文件的真实路径；不要求下载包拥有与变量相同的文件名。

```powershell
$dataRoot = 'D:/PaperData/TravelUAV'
$seenSplit = 'D:/PaperData/TravelUAV/seen_valset.json'
$unseenSplit = 'D:/PaperData/TravelUAV/unseen_valset.json'
$spawnAreas = 'D:/PaperData/TravelUAV/replace-with-spawn-areas.json'
$index = 'D:/PaperData/TravelUAV/travel_uav_index.json'
python -m evaluation.benchmarks.travel_uav.scripts.build_index --dataset-root $dataRoot --seen-split $seenSplit --unseen-split $unseenSplit --spawn-areas $spawnAreas --output $index
Get-FileHash $index -Algorithm SHA256
```

构建器返回 episode_count 和 sources，索引包含案例 ID、split、场景、指令与路径。历史本机索引包含 1418 个 Test Seen episode，SHA-256 为 `8a2dbe59a182774f147869269a4a612546031498d5e40fac0697227412152e87`。原始数据路径不同可能影响生成文件指纹，需同时对照源数据和选择 ID。

历史源文件名为 seen_valset.json 和 unseen_valset.json。split 是包含 `json` 路径字段的对象列表；spawn-area 文件是按地图名索引的对象，每张地图包含至少 18 项的原始记录行。如果出现 missing json 或 missing map 错误，检查传入文件种类。

## 3. 创建个人配置 {#config}

```powershell
Copy-Item evaluation/benchmarks/travel_uav/configs/travel_uav_test_seen_quick.example.json travel-eval.local
Copy-Item configs/maps/travel_uav_remote.example.json travel-maps.local
```

| 字段 | 取值与作用 |
|---|---|
| index_path | 生成的 travel_uav_index.json 的绝对路径 |
| expected_index_sha256 | 索引指纹，初次检查可填 null |
| split / difficulties | test_seen / [easy,hard]，对应表 3 |
| case_ids / limit_per_difficulty | 完整划分两项均为 null；完整运行前清空指定案例列表 |
| map_config_path | travel-maps.local |
| scene_map | 数据场景名 → 地图目录 ID，例如 NYCEnvironmentMegapa → travel_uav_nyc_megapa |
| env_path / context_config_path | .env / paper-context.local |
| output_dir / run_root | outputs/paper/travel/evaluation / outputs/paper/travel/runs |
| execution_mode / shutdown_policy | managed / hover |

地图目录每项填写实际 SSH、Linux 启动文件、绝对 remote_run_root 和对应相机。示例使用 `Drone_1 / FrontCamera`；先与官方 settings 模板及场景核对。前视传感器设置随场景模板保存。Linux 本机模板为 `configs/maps/travel_uav_linux_local.example.json`。

## 4. 预检选择与地图 {#validate}

```powershell
python -m evaluation.benchmarks.travel_uav.scripts.run_eval --config travel-eval.local --split test_seen --difficulties easy --limit-per-difficulty 1 --validate-only --eval-id travel-validate
```

从输出定位 `case_selection.json`，记录其中的案例 ID、场景和 readiness。数据可加载但地图无映射时，先修 `scene_map`，再运行预检。

## 5. 验证场景首帧 {#scene}

以下 map ID 按所选案例替换；命令会实际启动场景。

```powershell
flyagent observation-smoke-test --config travel-maps.local --map-id travel_uav_nyc_megapa --env-path .env --run-root outputs/paper/travel/connection --save-artifacts
```

确认前视画面能读出、车辆名与相机名匹配，再进入导航。普通首帧检查不布置评测目标，正式 Runner 会根据 episode 设置初始状态和目标。

## 6. 运行同一个单例 {#single}

将预检得到的 ID 写入变量。

```powershell
$caseId = 'replace-with-case-id-from-case_selection'
python -m evaluation.benchmarks.travel_uav.scripts.run_eval --config travel-eval.local --case-ids $caseId --eval-id travel-single
```

## 7. 运行 Table 3 设置 {#full}

确认配置的 `case_ids` 为 null，然后执行：

```powershell
python -m evaluation.benchmarks.travel_uav.scripts.run_eval --config travel-eval.local --split test_seen --difficulties easy,hard --all-per-difficulty --eval-id travel-seen-full
```

Full、Easy、Hard 应来自同一次完整运行的全体、easy 和 hard 分组。未见地图、未见目标划分用于其他分析时分别运行和标注，不并入 Table 3 Test Seen。

## 8. 读取输出与核对 {#results}

打开返回的 `eval_dir/summary.json`；逐案例文件在 `cases/<episode_id>/`，包括 `case_result.json`、`metrics.json` 和 `review.html`。`navigation_error` 是三维最终距离，成功阈值 20 m；SPL 使用官方路径长度减去成功半径的约定。保留原始 instruction 与目标真值，按[结果页](results.md#tables)汇总。
