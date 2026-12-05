# Reconcile the paper results

This page maps run artifacts to the paper tables. Preserve selection, scoring code and unfinished tasks before computing averages.

## Tables and execution settings {#tables}

| Paper table | Selected population | Metrics / paper reference |
|---|---|---|
| 1 · UAV-Flow | 273 Fixed + the same 273 Open IDs | Human SR; 92.31% / 90.11% |
| 2 · AerialVLN-S | val_seen / val_unseen, all difficulties | SR / OSR / SDTW pending full-trajectory verification; horizontal NE |
| 3 · TravelUAV | test_seen, Full / Easy / Hard over 1,418 retained cases | SR 44.92% / 55.94% / 31.34%; OSR 47.74% / 59.90% / 32.76%; NE, SPL; front view only |
| 4 · Components | Fixed 100 AerialVLN-S + 100 TravelUAV episodes | Full, module-stacked context, without knowledge, plan management, map skills |
| 5 · Visual budget | Fixed 100 + 100 episodes; 20% shorter / 80% longer paths | B=10/20/30; SR, nDTW or NE, input/output tokens and calls per task |

Tables 1–3 are main experiments; Tables 4–5 have their own cohorts. Baselines are cited upstream results; this repository does not contain every baseline's training and execution workflow. The research homepage uses verified 20 m figures and marks pending cells. The retained TravelUAV set includes 21 collision-disabled replacements.

## Which files contain the measurements? {#artifacts}

| File | Use |
|---|---|
| case_selection.json / selected_cases.json | Actual case IDs, split, selection count and provenance |
| summary.json | Runner aggregate, case completion and failure information |
| cases/<id>/case_result.json | Episode identity, completion/error state and metric values |
| cases/<id>/metrics.json | Per-episode scorer output and trajectory |
| manifest.json + frozen run configuration | Model, map, context budget, source and inputs used |
| memory/agent_transcript.jsonl + actions.jsonl + observations.jsonl | Chronological evidence for human review |
| Experiment per_request.csv / per_case.csv | Provider token/call accounting, selected attempt and per-task overhead |

Resolve directories from returned eval_dir and case_result.run_dir rather than treating example paths as fixed locations.

## Compute scores and coverage {#aggregate}

SR = 100 × successful episodes / planned episodes in the setting. Weight Overall by episode counts instead of averaging category percentages. OSR checks whether any trajectory point enters the goal region; record final successful termination and oracle arrival separately.

The pinned AerialVLN-S scorer uses horizontal XY distance and 20 m; SDTW = success × nDTW, displayed in percent. TravelUAV uses XYZ distance and 20 m, with SPL following the pinned effective_reference_path_length convention. Never turn missing NE into zero; report missing coverage and confirm final means after completion.

Deduplicate retries by dataset + split + episode_id using a predeclared retained-attempt rule, preserving failed attempts. Report planned, executed, scored, infrastructure-error and missing counts. Associate each UAV-Flow human label with variant + case_id and its retained run.

## Reuse fixed ablation and budget cohorts {#cohorts}

Three historical selections were recovered. Exports include only public task identities, split, difficulty, path length and data digests. Download them into the pinned checkout root and retain the files:

- [Table 4 · AerialVLN-S 100](assets/ablation-aerial.json)
- [Table 4 · TravelUAV 100](assets/ablation-travel.json)
- [Table 5 · paired 200](assets/budget-cohort.json)

Configure each dataset/split separately and clear difficulty caps. AerialVLN-S configs accept episode_ids, while TravelUAV accepts case_ids. For example, write the budget cohort's AerialVLN-S val_seen IDs to a separate profile:

```powershell
python -c "import json; from pathlib import Path; c=json.loads(Path('aerial-eval.local').read_text(encoding='utf-8-sig')); s=json.loads(Path('budget-cohort.json').read_text(encoding='utf-8')); c.update(split='val_seen',limit_per_difficulty=None,episode_ids=[x['episode_id'] for x in s['cases'] if x['dataset']=='aerial_vln' and x['split']=='val_seen']); Path('aerial-budget-seen.local').write_text(json.dumps(c,indent=2),encoding='utf-8')"
python -m evaluation.benchmarks.aerial_vln.scripts.run_eval --config aerial-budget-seen.local --all-per-difficulty --validate-only
```

Repeat for val_unseen. TravelUAV's cohort spans three splits, which must each be configured from the list. Running Test Seen alone does not reconstruct Table 4's mixed cohort.

For Table 5, use identical case IDs and model, setting history_projection.media.max_request_images to 10, 20 and 30 in separate personal context files. Give each run its own output_dir/run_root. Hold K=4, L=3 and initial/current observation retention fixed.

## What changes in component ablations? {#ablations}

| Variant | Change to isolate | Reproduction status |
|---|---|---|
| Full AeroPilot | Shared skills + interaction-ordered history | Recovered full-cohort IDs and result references |
| Module-stacked Context | Context construction, retaining the same cohort/model/skills | Exact reviewed preset still needs identification; a fresh random or unreviewed context is a new setting |
| w/o Knowledge | Disable knowledge access and injected operational guidance | Exact frozen toggle set still needs identification |
| w/o Plan Management | Remove plan-management input/tools coherently | Exact frozen toggle set still needs identification |
| w/o Map skills | Remove map recall and place-memory skill access coherently | Exact frozen toggle set still needs identification |

The paper commit predates the main branch's new module.json assembly. Validate ablations against historical plugin configs and frozen source rather than treating a current enabled=false switch as a verified paper ablation.

## Efficiency accounting and historical differences {#efficiency}

Sum input_tokens, output_tokens and valid calls per task, then average across the same task cohort; K means divide by 1,000. Retain failed/retried requests and missing usage, recording whether compactor calls are included. A per-request average is different from a per-task average.

Each budget was checked against the same 200 selected episodes. At B=10/20/30, the retained AerialVLN-S SR is 5% / 12% / 8% and TravelUAV SR is 13% / 13% / 21%. The visual-budget table uses navigation and request-cost figures from the same retained records.

Current verifiable coverage includes pinned commands, data selection, recovered cohorts and partial environment records. Remaining gaps are frozen Table 4 ablation configs, complete AerialVLN-S main-experiment trajectories and checksums for all scene files. Mark a table verified only after these are resolved and its runs are completed.
