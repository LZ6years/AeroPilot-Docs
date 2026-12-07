# Interaction history and run inspection

Match calls to receipts across D02–D04 of the umbrella flight, then check what reached the next request.

[![Interaction history and run inspection](assets/chapter-6.svg)](assets/chapter-6.svg)

Read each row from left to right. [Open full size](assets/chapter-6.svg)

<details><summary>Text version of the figure</summary><ul><li>Observation → obs_0001 → obs_0001 → obs_0002</li><li>Tool call → Depth (41,148) → Left for 1.5 s → Turn left 55°</li><li>Receipt → 6.2 m → Location updated → Yaw updated</li><li>Next input → Ray range → New viewpoint → Inspect left gap</li></ul></details>

## Recorded flight: from range to viewpoint {#umbrella}

These excerpts come from the same umbrella episode. Read the figure left to right by decision and down each column for the request, result and evidence.

Run ID: `uav_flow_2025-05-12_21-48-46_attempt1_20261019_225000_d71940`

### D02 · skill.pixel_depth.measure_pixel_depth {#d02}

I’ll check the umbrella’s range to judge how far to move toward the left-side passage.

~~~json
{
  "assistant_turn": "turn_0006",
  "observation_id": "obs_0001",
  "tool_call_id": "call_Kd6VL7soahrZPCECAyEtyGTF",
  "tool_name": "skill.pixel_depth.measure_pixel_depth",
  "args": {
    "observation_id": "obs_0001",
    "pixel_x": 41,
    "pixel_y": 148
  },
  "tool_result": {
    "event_id": "turn_0007",
    "tool_call_id": "call_Kd6VL7soahrZPCECAyEtyGTF",
    "message": "CURRENT observation obs_0001: Selected pixel (41, 148) depth: 6.2 m (ray_range)."
  }
}
~~~

### D03 · uav.move_body {#d03}

The canopy is about six metres away. I’ll first shift left to get a clearer view of the space beside it.

~~~json
{
  "assistant_turn": "turn_0008",
  "observation_id": "obs_0001",
  "tool_call_id": "call_hFDdZaG8CoTdY4V2gxxxFoGx",
  "tool_name": "uav.move_body",
  "args": {
    "duration": 1.5,
    "vx": 0,
    "vy": -1,
    "vz": 0
  },
  "tool_result": {
    "event_id": "turn_0009",
    "tool_call_id": "call_hFDdZaG8CoTdY4V2gxxxFoGx",
    "message": "UnrealCV location updated"
  }
}
~~~

### D04 · uav.turn_relative {#d04}

I’ll turn left to inspect the gap between the umbrella and the storefronts.

~~~json
{
  "assistant_turn": "turn_0011",
  "observation_id": "obs_0002",
  "tool_call_id": "call_3hrusmxXStTCxcoDVe2l3Dia",
  "tool_name": "uav.turn_relative",
  "args": {
    "yaw_deg": -55
  },
  "tool_result": {
    "event_id": "turn_0012",
    "tool_call_id": "call_3hrusmxXStTCxcoDVe2l3Dia",
    "message": "UnrealCV yaw updated"
  }
}
~~~

<div class="obs-pair"><figure><img src="../assets/obs_0001.png" alt="obs_0001"><figcaption>obs_0001 · D02 / D03</figcaption></figure><figure><img src="../assets/obs_0002.png" alt="obs_0002"><figcaption>obs_0002 · D04</figcaption></figure></div>

### Verify D03 → D04 {#verify-history}

1. Search `memory/agent_transcript.jsonl` for the D03 `tool_call_id`. Match the request and the location-update receipt. Inspect the next image to see the effect.
2. Open `debug/tool_loop/<task key>/decision_0004.json` in this run. Inspect `checkpoint_observation_id` and `model_rounds[0].request.messages`. The saved messages contain the D03 call ID, `UnrealCV location updated`, `6.2 m` and `obs_0002`.
3. Compare the public intent and arguments at D04. The model requested a left turn to inspect the gap. A transcript alone establishes event order. Use the saved request to establish what the model actually received.

## Connect calls and observations {#history}


When the model changes its mind, identify the observation and previous result that the decision used. The model receives selected context; the run directory keeps the recorded events.

### Join by identifiers {#history-1}

Start at an `assistant_turn` in `memory/agent_transcript.jsonl`. Locate its preceding state checkpoint and observation ID, then match a tool call to the `tool_result` with the same tool-call ID. Compare physical execution with `memory/actions.jsonl` and the next observation with `memory/observations.jsonl`. Several calls can refer back to one image.

### Why earlier evidence can still matter {#history-2}

Under the selected context policies, earlier interactions may be summarized, recent records retained and visual evidence selected within a budget. Preserve the association between a call and its result. To examine an unexpected omission compare the raw record with the model request, then inspect [the context pipeline](policies.md).


## Inspect a flight by run ID {#inspect-run}


Use this page when a user saw “action succeeded” but the goal was missed. Conversation, scene session, and run identify different things.

### Find the frozen inputs {#inspect-run-1}

Take the run ID from chat or the workbench. Look under `.operator/workbench/runs/<run_id>/`. Compare `config/maps.json`, `config/map_revision.json` and `operator/configuration.json` with the intended map and plugin revision. An older run keeps its own inputs even after you edit today's defaults.

### Inspect evidence {#inspect-run-2}

Locate the instruction, public intent, requested arguments and receipt via [interaction history](history.md). Compare observed pose or pixels before and after the action. Distinguish a missing tool, a rejected request, an accepted device command and a completed goal; each sends you to a different debugging page.

## Storage and permanent deletion {#storage}

Open **Settings → Data and storage** to locate the workbench root, configurations, state database, managed import copies and service logs. The displayed scan time tells you when directory sizes were last measured.

Deletion is permanent after confirmation. Deleting a chat removes its messages and links while keeping independent run files. Deleting a run removes only files with verified workbench ownership; external source directories are kept. Deleting a model or map removes the saved profile while historical task snapshots remain. Active sessions, defaults and other live references can block deletion; resolve the reported reference before retrying.

On upgrade, legacy recycle-bin entries are processed using the same protections. Per-object results are written to `.operator/workbench/state/deletion-migration.json`. Inspect blocked entries, resolve their references and restart to retry unresolved entries. There is no restore or undo-deletion operation in the new interface.
