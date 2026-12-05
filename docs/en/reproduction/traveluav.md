# TravelUAV: goal navigation

Work at the [pinned checkout](index.md#version) root after [environment setup](environment.md). Table 3 evaluates AeroPilot on Test Seen with front-view RGB.

## 1. Confirm the source and commands {#version}

```powershell
git rev-parse HEAD
python -m evaluation.benchmarks.travel_uav.scripts.run_eval --help
python -m evaluation.benchmarks.travel_uav.scripts.build_index --help
```

## 2. Download assets and build the index {#data}

Obtain task-format instructions from the [official TravelUAV project](https://github.com/buaa-colalab/TravelUAV), plus [trajectory data](https://huggingface.co/datasets/wangxiangyu0814/TravelUAV) and [scene packages](https://huggingface.co/datasets/wangxiangyu0814/TravelUAV_env). Preserve official split/spawn-area files and their relative layout.

Set these four input variables to actual downloaded paths. The download does not need to use the variable names as filenames.

```powershell
$dataRoot = 'D:/PaperData/TravelUAV'
$seenSplit = 'D:/PaperData/TravelUAV/seen_valset.json'
$unseenSplit = 'D:/PaperData/TravelUAV/unseen_valset.json'
$spawnAreas = 'D:/PaperData/TravelUAV/replace-with-spawn-areas.json'
$index = 'D:/PaperData/TravelUAV/travel_uav_index.json'
python -m evaluation.benchmarks.travel_uav.scripts.build_index --dataset-root $dataRoot --seen-split $seenSplit --unseen-split $unseenSplit --spawn-areas $spawnAreas --output $index
Get-FileHash $index -Algorithm SHA256
```

The builder returns episode_count and sources; the index includes case IDs, split, scene, instruction and trajectory. The historical local index contains 1,418 Test Seen episodes and has SHA-256 8a2dbe59a182774f147869269a4a612546031498d5e40fac0697227412152e87. Different raw-data paths may change the generated digest; also compare source data and selected IDs.

The historical source files are seen_valset.json and unseen_valset.json. A split is a list of objects containing a json path. Spawn metadata is an object keyed by map name, containing original rows with at least 18 fields. For missing-json or missing-map errors, check that the correct file kind was supplied.

## 3. Create private profiles {#config}

```powershell
Copy-Item evaluation/benchmarks/travel_uav/configs/travel_uav_test_seen_quick.example.json travel-eval.local
Copy-Item configs/maps/travel_uav_remote.example.json travel-maps.local
```

| Field | Value / meaning |
|---|---|
| index_path | Absolute path to the generated travel_uav_index.json |
| expected_index_sha256 | Index digest, or null while first checking the local index |
| split / difficulties | test_seen / [easy,hard] for Table 3 |
| case_ids / limit_per_difficulty | null / null for the full split; clear saved case_ids before full evaluation |
| map_config_path | travel-maps.local |
| scene_map | Dataset scene name → maps[].map_id, e.g. NYCEnvironmentMegapa → travel_uav_nyc_megapa |
| env_path / context_config_path | .env / paper-context.local |
| output_dir / run_root | outputs/paper/travel/evaluation / outputs/paper/travel/runs |
| execution_mode / shutdown_policy | managed / hover |

Fill actual SSH settings, Linux executables, absolute remote_run_root and cameras for each map. The example uses Drone_1 / FrontCamera; check these against official settings and the scene. Retain front-view sensor settings with the map template. The Linux-local template is configs/maps/travel_uav_linux_local.example.json.

## 4. Validate selection and maps {#validate}

```powershell
python -m evaluation.benchmarks.travel_uav.scripts.run_eval --config travel-eval.local --split test_seen --difficulties easy --limit-per-difficulty 1 --validate-only --eval-id travel-validate
```

Locate case_selection.json in the output and record its case ID, scene and readiness. If data loads but a scene lacks a map, fix scene_map before repeating validation.

## 5. Verify the first scene image {#scene}

Replace the map ID with the one needed by the selected case. This starts a real scene.

```powershell
flyagent observation-smoke-test --config travel-maps.local --map-id travel_uav_nyc_megapa --env-path .env --run-root outputs/paper/travel/connection --save-artifacts
```

Verify the front image, vehicle and camera before navigation. The observation smoke check does not place the evaluation target; the benchmark runner sets episode state and target.

## 6. Run the same single case {#single}

Set the variable to the ID selected during validation.

```powershell
$caseId = 'replace-with-case-id-from-case_selection'
python -m evaluation.benchmarks.travel_uav.scripts.run_eval --config travel-eval.local --case-ids $caseId --eval-id travel-single
```

## 7. Run the Table 3 setting {#full}

Confirm case_ids is null in the profile, then run:

```powershell
python -m evaluation.benchmarks.travel_uav.scripts.run_eval --config travel-eval.local --split test_seen --difficulties easy,hard --all-per-difficulty --eval-id travel-seen-full
```

Compute Full, Easy and Hard from the complete run and its easy/hard groups. Label unseen-map and unseen-object evaluations separately; they are outside Table 3's Test Seen result.

## 8. Read and reconcile outputs {#results}

Open summary.json in the returned eval_dir. Per-case files under cases/<episode_id> include case_result.json, metrics.json and review.html. navigation_error is final 3D distance, with a 20 m success threshold; SPL follows the official convention of subtracting the success radius from reference length. Preserve original instructions and target truth and aggregate using the [results guide](results.md#tables).
