# UAV-Flow：任务与成功判定

在[固定论文版本](index.md#version)根目录执行，并完成[模型与上下文设置](environment.md#model)。本任务使用 UnrealCV 场景。

## 1. 确认版本 {#version}

```powershell
git rev-parse HEAD
python -m evaluation.benchmarks.uav_flow.scripts.run_manual_eval --help
```

## 2. 准备任务与 UnrealZoo {#data}

从 [UAV-Flow 官方项目](https://github.com/buaa-colalab/UAV-Flow)准备 UAV-Flow-Eval 及其场景下载入口。保持如下结构，场景包按上游说明解压：

```text
D:/PaperData/UAV-Flow/UAV-Flow-Eval/
  test_jsons/<case-id>.json
  classified_instr.json
D:/Scenes/Collection_WinNoEditor/
  Collection/Binaries/Win64/Collection.exe
```

每个任务 JSON 保留原始 `instruction` 与 `instruction_unified`。分类文件决定类别归属；选择后应得到 273 个原始任务，不依赖模型重新生成指令。

## 3. 创建 Fixed / Open 配置 {#config}

```powershell
Copy-Item evaluation/benchmarks/uav_flow/configs/uav_flow_eval.example.json flow-fixed.local
Copy-Item configs/maps/unrealcv_actor_control.example.json flow-maps.local
```

先填写 Fixed，再复制为 Open，修改 instruction_field。

| 字段 | 取值与作用 |
|---|---|
| uav_flow_repo_path | D:/PaperData/UAV-Flow/UAV-Flow-Eval |
| map_config_path / map_id | flow-maps.local / downtownwest_local_unrealcv |
| instruction_field | Fixed 用 instruction_unified；Open 用 instruction |
| classes / case_ids / limit_per_class / max_cases | 完整运行时四项均为 null |
| enable_sr_judge | 论文使用人工 SR，设为 false |
| planner_depth_input / stmr_mode | 共享 RGB 设置下均为 off |
| env_path / context_config_path | .env / paper-context.local |
| output_dir / run_root | outputs/paper/flow/evaluation / outputs/paper/flow/runs |
| save_artifacts / generate_html_review | 两项均为 true，保留人工复核所需素材 |

在地图文件中填写 `maps[].root` 为 Collection_WinNoEditor 的真实路径，核对 `launch.windows` 与 `launch.args` 的 DowntownWest 场景名。`unrealcv.port` 应与插件配置匹配；`camera_id`、`control_target=actor`、actor 名、比例、单位转换、相机跟随与初始地面高度共同决定观测和动作。保留公开模板设置，并在实际场景验证 actor 可控制。

```powershell
Copy-Item flow-fixed.local flow-open.local
# Edit flow-open.local: instruction_field = "instruction"
```

## 4. 检查依赖与任务选择 {#validate}

```powershell
python -m evaluation.benchmarks.uav_flow.scripts.run_manual_eval --config flow-fixed.local --preflight-only
```

`--preflight-only` 检查 UnrealCV 等依赖，不启动 UE，也不代表全部任务已经校验。任务数量可用公开 loader 单独检查，先把第 2 步路径代入：

```powershell
python -c "from evaluation.benchmarks.uav_flow.cases import load_cases; c=load_cases('D:/PaperData/UAV-Flow/UAV-Flow-Eval',limit_per_class=None,instruction_field='instruction_unified'); print(len(c)); print(c[0].case_id)"
```

若数量不是 273，先检查下载、分类和任务 JSON 完整性。Fixed 和 Open 应使用相同 case ID 集合；检查两种文本字段都非空。

## 5. 检查场景与首帧 {#scene}

```powershell
flyagent observation-smoke-test --config flow-maps.local --map-id downtownwest_local_unrealcv --env-path .env --run-root outputs/paper/flow/connection --save-artifacts
```

此时检查的是基础场景连接。episode 中物体位置和目标状态由 UAV-Flow scenario controller 准备；启动地图的普通首帧不会替代案例布置。

## 6. 运行一个案例 {#single}

```powershell
python -m evaluation.benchmarks.uav_flow.scripts.run_manual_eval --config flow-fixed.local --case-ids 2025-05-12_21-48-46 --eval-id flow-fixed-umbrella
```

该 ID 为已使用的遮阳伞案例，需在自己的 test_jsons 中存在。比对原始任务文本、RGB、public intent、工具参数与回执，完成后人工记录是否满足指令。

## 7. 运行完整 273 × 2 设置 {#full}

```powershell
python -m evaluation.benchmarks.uav_flow.scripts.run_manual_eval --config flow-fixed.local --all-cases --no-sr-judge --eval-id flow-fixed-full
python -m evaluation.benchmarks.uav_flow.scripts.run_manual_eval --config flow-open.local --all-cases --no-sr-judge --eval-id flow-open-full
```

`--all-cases` 清除类别、案例 ID 和数量限制。两次运行使用相同模型、地图、技能和历史设置。自动 judge 可用于单独的辅助分析；Table 1 的 SR 来自人工标注，不能直接用 judge 输出替换。

## 8. 人工复核与 Table 1 {#results}

从返回 eval_dir 打开 summary.json 和逐案例 review.html。按 `variant + case_id` 保存人工 success、标注依据和对应 run；运行结束、工具返回成功和任务满足分别核对。Overall = 100 × 全部成功数 / 273；每类分别计算，再按样本数量加权。检查 finalized_case_count、failure_counts 和缺失标注；未执行或未标注的任务必须在覆盖表列出。[汇总与已知差异](results.md)。
