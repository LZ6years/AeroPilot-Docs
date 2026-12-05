# 汇总论文结果

本页将运行产物对应到论文表格。下列参考值与[研究主页](https://lz6years.github.io/AeroPilot-Docs/?lang=zh#results)均采用论文表 1–5 的原始数值。复现时先保存选择清单、评分代码和未完成任务，再计算自己的运行均值。

## 表格与运行设置 {#tables}

| 论文表格 | 实验设置 | 指标与论文参考值 |
|---|---|---|
| 1 · UAV-Flow | Fixed、Open 各 273 个相同案例 | 人工 SR：92.31% / 90.11% |
| 2 · AerialVLN-S | val_seen / val_unseen，全部难度 | SR：20.42% / 16.01%；OSR：26.43% / 25.61%；SDTW、水平 NE |
| 3 · TravelUAV | test_seen，Full / Easy / Hard | SR：47.67% / 58.88% / 33.86%；OSR：51.62% / 63.86% / 36.54%；NE、SPL |
| 4 · 组件消融 | 两个基准各固定 100 个案例 | 完整方法、模块分组上下文，以及移除知识、计划管理或地图技能 |
| 5 · 视觉预算 | 两个基准各固定 100 个案例；短路径占 20%、长路径占 80% | B=10/20/30；SR、nDTW 或 NE，以及每任务 token 与调用数 |

表 1–3 是主实验，表 4–5 使用各自子集。基线数值引用论文中的上游结果；本仓库没有提供全部基线的训练与执行流程。主页按论文原表展示数值，检查复现结果时则读取自己完成运行后生成的产物。

## 从哪些文件读数？ {#artifacts}

| File | Use |
|---|---|
| case_selection.json / selected_cases.json | 实际选择的案例 ID、划分、数量和来源 |
| summary.json | 评测汇总、案例完成状态与失败信息 |
| cases/<id>/case_result.json | 案例身份、完成 / 错误状态与指标 |
| cases/<id>/metrics.json | 逐案例评分器输出与轨迹 |
| manifest.json + frozen run configuration | 实际模型、地图、上下文预算、源代码和输入 |
| memory/agent_transcript.jsonl + actions.jsonl + observations.jsonl | 按时间组织的人工复核证据 |
| Experiment per_request.csv / per_case.csv | 模型 token / 调用计数、保留的尝试与每任务开销 |

运行目录以返回的 eval_dir 和 case_result 中的 run_dir 为准，不把示例路径当作固定位置。

## 计算分数与覆盖率 {#aggregate}

SR = 100 × 成功任务数 / 该设置计划任务数。分组 Overall 按 episode 数量加权；不直接平均类别百分比。OSR 检查轨迹任意点是否进入目标区域；正常终止的 SR 与曾到达的 OSR 单独记录。

AerialVLN-S 固定评分器使用 XY 水平距离、20 m；SDTW = success × nDTW，论文以百分数展示。TravelUAV 使用 XYZ 距离、20 m，SPL 按该提交的 effective_reference_path_length 约定计算。NE 的缺失值不能转成 0；报告缺失数并在补齐后确认最终均值。

重试按 dataset + split + episode_id 保留事先约定的最终有效 attempt，并记录所有失败尝试。覆盖报告列出计划数、执行数、有效评分数、基础设施错误数、缺失数。UAV-Flow 人工标签按 variant + case_id 关联到唯一保留运行。

## 重用固定的消融与预算子集 {#cohorts}

已从历史 selected_cases 文件恢复三份清单，只导出公开任务标识、split、难度、路径长度与数据指纹。下载到固定版本仓库根目录并保留原文件：

- [Table 4 · AerialVLN-S 100](assets/ablation-aerial.json)
- [Table 4 · TravelUAV 100](assets/ablation-travel.json)
- [Table 5 · paired 200](assets/budget-cohort.json)

每组按 dataset、split 分开配置，解除 difficulty 数量上限。AerialVLN-S 的配置支持 `episode_ids`；TravelUAV 支持 `case_ids`。例如把下载的预算清单中 AerialVLN-S val_seen 的 ID 写入独立配置：

```powershell
python -c "import json; from pathlib import Path; c=json.loads(Path('aerial-eval.local').read_text(encoding='utf-8-sig')); s=json.loads(Path('budget-cohort.json').read_text(encoding='utf-8')); c.update(split='val_seen',limit_per_difficulty=None,episode_ids=[x['episode_id'] for x in s['cases'] if x['dataset']=='aerial_vln' and x['split']=='val_seen']); Path('aerial-budget-seen.local').write_text(json.dumps(c,indent=2),encoding='utf-8')"
python -m evaluation.benchmarks.aerial_vln.scripts.run_eval --config aerial-budget-seen.local --all-per-difficulty --validate-only
```

对 val_unseen 重复同样步骤；TravelUAV 根据清单分别覆盖三个 split。不要只运行 Test Seen 后与 Table 4 的混合子集比较。

Table 5 使用相同案例清单和模型，分别将个人 context 配置的 `history_projection.media.max_request_images` 设为 10、20、30。每组独立 output_dir/run_root；固定其余设置，包括 K=4、L=3 与初始/当前观测保留。

## 组件消融需要改哪些设置？ {#ablations}

| Variant | Change to isolate | Reproduction status |
|---|---|---|
| Full AeroPilot | Shared skills + interaction-ordered history | Recovered full-cohort IDs and result references |
| Module-stacked Context | Context construction, retaining the same cohort/model/skills | Exact reviewed preset still needs identification; a fresh random or unreviewed context is a new setting |
| w/o Knowledge | Disable knowledge access and injected operational guidance | Exact frozen toggle set still needs identification |
| w/o Plan Management | Remove plan-management input/tools coherently | Exact frozen toggle set still needs identification |
| w/o Map skills | Remove map recall and place-memory skill access coherently | Exact frozen toggle set still needs identification |

论文提交没有主分支的新 module.json 装配格式。消融必须按历史插件配置与冻结源实现核对，不能把主分支的一条 enabled=false 当作已验证的论文消融。

## 效率统计与历史差异 {#efficiency}

先逐 task 累加模型请求的 input_tokens、output_tokens、有效调用数，再对同一批任务取平均；K 表示除以 1000。保留调用失败、重试与缺失 usage，单独记录 compactor 请求是否计入。不能把每次请求的平均值当作每任务平均值。

论文表 5 中，B=10/20/30 的 AerialVLN-S SR 为 12.00% / 15.00% / 13.00%，TravelUAV SR 为 37.00% / 38.00% / 43.00%。B=30 时，TravelUAV NE 为 93.95 m，每任务平均输入 / 输出 token 为 1794.14K / 7.53K，平均调用数为 58.39。这些是论文参考值，不代表对下载的案例清单重新执行了一次评测。

当前可核验的是固定版本命令、数据选择、已找到的 cohort 和部分环境记录。完整表 4 的冻结消融配置、AerialVLN-S 主实验完整评分轨迹、所有场景文件校验和仍是明确缺口。补齐并实际运行后，才标记对应表格验证通过。
