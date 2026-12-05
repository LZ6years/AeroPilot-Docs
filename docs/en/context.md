# Context: what reaches the model

Compare a waypoint reader with a state view and verify how progress enters the request.

[![Context: what reaches the model](assets/chapter-8.svg)](assets/chapter-8.svg)

Read each row from left to right. [Open full size](assets/chapter-8.svg)

<details><summary>Text version of the figure</summary><ul><li>Tool path → Select route.read → Read task state → Tool result</li><li>State path → Progress snapshot → route_progress → model_messages</li></ul></details>

## Two paths for one waypoint {#compare-paths}

| Checkpoint | Tool call | State view |
|---|---|---|
| Initiator | The model or a parent tool invokes `route.read` | Task assembly calls `session.snapshot()` |
| Value | First read returns 0; child read after advance returns 1 | `handler.py:state` exposes `route_progress` from the same task object |
| Verification | `composite.child.waypoint_index` is 1 | `model_messages[0].content` contains `{"route_progress":{"waypoint_index":1}}` |

**If progress is missing**, inspect the task object, the state-view key and provider, the `model` audience, then the messages built by the context pipeline. A key present in a report still needs to be checked in the actual request.

## Image, pose, motion and map {#context}


Use a context contributor when evidence should be included in the model input without a tool call. AgentLoop obtains this information through the configured pipeline.

### Four types of evidence {#context-1}

Image supplies visual evidence, pose describes position and orientation, motion describes recent movement, and map can describe task-local spatial memory. Check the actual `context.image`, `context.pose`, `context.motion` and map contributors in the module catalog. A discovered contributor still needs to be enabled; map contributions from multiple providers can conflict.

### What should change? {#context-2}

Inspect the configuration report for `type=context` and the contribution name. After starting a new task inspect what the pipeline actually put in its request. For small structured task progress use a [state view](context.md#state-view). For an on-demand sensor query use [Skills](skills.md).


## Expose task progress {#state-view}


A read skill returns data on demand. A state view lets the host/pipeline obtain a task snapshot without asking the model to call that reader. Compare them on the same waypoint example.

### Register the state view {#state-view-1}

In `demos/plugin_extensions/feature/module.json` the `advance` contribution declares a state view with key `route_progress`, entrypoint `handler.py:state` and audiences `model` and `report`. The provider acquires the same task-owned Progress object used by the skills. Its snapshot contains `waypoint_index`.

### Verify the model input {#state-view-2}

{{sample:statecheck}}

The initial `route.read` returns index 0. After advance, the child read returns 1. `session.snapshot()` exposes the progress to the example pipeline, whose `model_messages` include `{"route_progress":{"waypoint_index":1}}`. That last message is the evidence that the state reached the model context.

### Match the declaration to its output {#state-view-3}

This JSON fragment comes from the `advance` contribution. The `model` audience makes the view available to the pipeline. The pipeline decides which views to serialize into a request.

~~~json
{
  "state_views": [
    {
      "key": "route_progress",
      "entrypoint": "handler.py:state",
      "audiences": [
        "model",
        "report"
      ],
      "order": 10
    }
  ]
}
~~~

### Inspect each sensor contribution {#sensor-evidence}

| Question | Source | What to compare |
|---|---|---|
| Which image reached the model? | The image module selects current RGB and historical evidence from candidate frames | Check the observation ID, attachment count and selection role. If current RGB cannot be loaded, look for `current_rgb_unavailable` before interpreting an older frame as current. |
| Are world coordinates visible? | The pose module reads recent pose records and keeps full pose in audit metadata | Compare the audited `latest_pose` with the ground clearance available to the model. Coordinates in the audit do not establish their inclusion in the request. |
| How far did the vehicle move? | The motion module reads measurements since the instruction and over the last window | Inspect `forward_m`, `right_m`, `up_m` and `yaw_delta_deg`. Compare these measured values with the movement requested by the tool. |
| Where did a remembered place come from? | The default map module recalls memory by map and scene instance | Inspect `recalled_map_memories` and `requires_reconfirmation`. Use a new observation to verify a recalled place marked for reconfirmation. |
