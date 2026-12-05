# Run a benchmark

Run one offline episode and inspect the action count, task result and cleanup status.

[![Run a benchmark](assets/chapter-4.svg)](assets/chapter-4.svg)

Read each row from left to right. [Open full size](assets/chapter-4.svg)

<details><summary>Text version of the figure</summary><ul><li>Inputs → Dataset task → Scene and task → Run trace</li><li>Outputs → Trace and truth → Evaluator → Report / cleanup</li></ul></details>



## Benchmark runner {#runner}


Choose the runner to execute repeatable episodes and score their traces. Start with a deterministic offline exercise.

### Run one episode {#runner-1}

{{sample:runner}}

Use a fresh output directory. The scripted model requests a 10° turn in an in-memory environment. Check the report for `success=true`, `actions=1`, `request_count=2`, and `scene_closed=true`. These check integration, not navigation accuracy.

### Reproduce a dataset {#runner-2}

The case adapter prepares the instruction and initial state; the scenario controller handles setup and cleanup; the evaluator scores a frozen trace. Keep scoring truth out of model input. Use the pinned paper version and dataset guide: [AerialVLN-S](reproduction/aerialvln.md), [TravelUAV](reproduction/traveluav.md), [UAV-Flow](reproduction/uav-flow.md).


[Paper experiments: version, environment and complete evaluation](reproduction/index.md)
