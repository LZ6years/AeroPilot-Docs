# AerialVLN-S: route evaluation

Follow all eight steps at the [pinned paper checkout](index.md#version) root after [preparing the client](environment.md).

## 1. Confirm source and setting {#version}

```powershell
git rev-parse HEAD
python -m evaluation.benchmarks.aerial_vln.scripts.run_eval --help
```

Table 2 uses aerialvln-s val_seen and val_unseen. Include low, medium and high difficulties and summarize each split separately.

## 2. Download and inspect assets {#data}

Download AerialVLN-S data and matching AirSim scenes through the [official AirVLN project](https://github.com/AirVLN/AirVLN) Dataset / Environment instructions. Follow its archive extraction instructions. Keep split files in one local dataset root:

```text
D:/PaperData/aerialvln-s/
  val_seen.json
  val_unseen.json
```

```powershell
$datasetRoot = 'D:/PaperData/aerialvln-s'
Get-FileHash "$datasetRoot/val_seen.json" -Algorithm SHA256
```

The validated local val_seen contains 333 episodes with SHA-256 29b52c9b7a5554376410f5d1d0631f563b29df730c20fb1b7adc23f36c004ac3. val_unseen contains 531 with SHA-256 e364ca423fa27422857e101ad3705f6b14dbdac5c7e49bbeafee3d5ab2ed7504. Investigate a different digest before proceeding. Place scene packages on the host that runs UE.

## 3. Create evaluation and map profiles {#config}

```powershell
Copy-Item evaluation/benchmarks/aerial_vln/configs/aerial_vln_s_val_seen_full.example.json aerial-eval.local
Copy-Item configs/maps/aerial_vln_s_remote.example.json aerial-maps.local
```

Edit aerial-eval.local. Replace example paths with actual ones; JSON paths can use forward slashes or escaped backslashes.

| Field | Value / meaning |
|---|---|
| dataset_root | D:/PaperData/aerialvln-s; directory containing split JSON |
| dataset_family / split | aerialvln-s / val_seen; CLI can override split |
| expected_split_sha256 | Digest of the active split, or null while checking a new download; update when changing split |
| difficulties / limit_per_difficulty | [low,medium,high] / null for full selection |
| map_config_path | aerial-maps.local |
| scene_map | Dataset environment ID → maps[].map_id; e.g. "2" → "airvln_remote_env_2" |
| env_path / context_config_path | .env / paper-context.local |
| output_dir / run_root | outputs/paper/aerial/evaluation / outputs/paper/aerial/runs |
| execution_mode | managed to launch/own a scene; attach to reuse an externally prepared scene |
| shutdown_policy / save_artifacts | hover / true |

In aerial-maps.local, fill ssh.host/user/key_path, launch.linux_executable, launch.remote_run_root and the AirSim settings template for every required map. scene_map values must match catalog map_id values. Keep Linux paths in Linux form and set remote_run_root to an absolute directory on the remote data disk.

A client on the Linux simulator host can instead start from configs/maps/aerial_vln_linux_local.example.json, keeping map IDs aligned.

## 4. Validate data and map coverage {#validate}

```powershell
python -m evaluation.benchmarks.aerial_vln.scripts.run_eval --config aerial-eval.local --split val_seen --difficulties low --limit-per-difficulty 1 --validate-only
```

Inspect dataset_provenance, case_selection and execution_readiness. Keep the emitted selection file. Validation does not call the model or launch an SSH scene. Fix missing scene mappings in the catalog first.

## 5. Check the scene and first frame {#scene}

Substitute the map ID required by the selected case for airvln_remote_env_2. This command starts a real scene and requests an observation.

```powershell
flyagent observation-smoke-test --config aerial-maps.local --map-id airvln_remote_env_2 --env-path .env --run-root outputs/paper/aerial/connection --save-artifacts
```

Inspect RGB, depth, map snapshots and observation records. Check SSH reachability, process startup and image capture separately. Fix scene/settings issues before attempting navigation.

## 6. Run one episode {#single}

```powershell
python -m evaluation.benchmarks.aerial_vln.scripts.run_eval --config aerial-eval.local --split val_seen --difficulties low --limit-per-difficulty 1 --max-cases 1 --eval-id aerial-single
```

This deterministically selects within a split and difficulty. Record the actual episode ID from step 4 and verify it after execution. This runner has no --case-ids flag; do not copy TravelUAV's flag into this command.

## 7. Run the full paper splits {#full}

```powershell
python -m evaluation.benchmarks.aerial_vln.scripts.run_eval --config aerial-eval.local --split val_seen --difficulties low,medium,high --all-per-difficulty --eval-id aerial-seen-full
python -m evaluation.benchmarks.aerial_vln.scripts.run_eval --config aerial-eval.local --split val_unseen --difficulties low,medium,high --all-per-difficulty --eval-id aerial-unseen-full
```

Update expected_split_sha256 when changing splits. Full runs remove --max-cases and single-case limits. Retain selected IDs, effective configs and outcomes.

## 8. Read outputs and compare Table 2 {#results}

Open summary.json under the returned eval_dir, then per-case metrics.json, case_result.json and review.html under cases/<episode_id>. The pinned evaluator uses horizontal XY NE and a 20 m threshold and emits success, oracle_success, ndtw and sdtw. Table 2 reports SR/OSR/SDTW as percentages and NE in meters. Check denominators and unfinished cases in [result reconciliation](results.md#tables).
