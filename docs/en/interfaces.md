# Scenes, observations and actions

Acquire a scene instance, read an observation, send an action and check its outcome in a new observation.

[![Scenes, observations and actions](assets/chapter-11.svg)](assets/chapter-11.svg)

Read each row from left to right. [Open full size](assets/chapter-11.svg)

<details><summary>Text version of the figure</summary><ul><li>Operator API → Web or CLI → Workbench → Map selection</li><li>EnvClient → Scene instance → Observe → act → Receipt → view</li></ul></details>



## Operator API and EnvClient {#interfaces}


Trace the caller before choosing an API. The Web workbench and CLI talk to Operator API. Runtime and evaluation code depend on `src.env_client.EnvClient` to talk to a scene.

### Compare two requests {#interfaces-1}

| Caller | Input | Result |
|---|---|---|
| CLI or browser | `GET /api/v1/environment-profiles` | Saved map profiles, not camera images |
| Runtime using EnvClient | `get_observation(instance_id, agent_id, modalities)` | Observation tied to a live scene instance |

### Verify the boundary {#interfaces-2}

Run `aeropilot map list` before scene startup. A listed profile proves configuration visibility. Use the [scene lifecycle](interfaces.md#scenes) and [observation](interfaces.md#observations) checks for readiness. Keep backend SDK imports out of public callers. [Workbench HTTP index](config-map.md#http).


## Scene lifecycle {#scenes}


Use scene methods to acquire and release an actual instance. A local map ID names a saved profile. An instance ID names a running scene and is required by observation and action calls.

### Lifecycle {#scenes-1}

<div class="flow"><strong>EnvClient sequence</strong><ol><li><b>get_or_start_scene(map_id, scene_id=None)</b><span>Reuse or start → SceneInstance</span></li><li><b>get_observation(instance_id, agent_id, modalities)</b><span>Read the initial observation</span></li><li><b>execute_action(instance_id, agent_id, action, args)</b><span>ActionResult → inspect a new observation</span></li><li><b>stop_scene(instance_id)</b><span>Release according to ownership</span></li></ol></div>

`start_scene` requests a scene; `reset_scene` requests a soft reset and returns the current description. Consult `SceneInstance.capabilities` and soft-reset support before relying on it. `health_check()` returns whether the service is reachable, not whether your camera is ready.

### Diagnose a failure {#scenes-2}

Keep the returned `scene_instance_id` and inspect `status`, `map_id` and `process_ownership`. An old ID after stop/reset or a bad executable should send you back to instance/configuration checks before trying a physical action.


## Read an observation {#observations}


Read the scene before moving and again after a physical step. The requested modalities must be supported by that instance.

### Contract and output {#observations-1}

`get_observation(scene_instance_id, agent_id, modalities) → Observation`. The returned object contains `scene_instance_id`, `agent_id`, `modalities` and `data`. Check capabilities and request the channels needed by the observation profile; the pose and image encodings belong to the chosen adapter/profile.

### Verify that an image belongs to this call {#observations-2}

Check agent, scene, camera, requested modality and image dimensions. For pixel depth, use the original RGB bounds and its paired depth; a ray range is neither horizontal distance nor proof of target identity. A blank image, wrong camera name, or unsupported modality is an observation issue even if the service health check passes. [Run evidence](history.md#inspect-run).


## Execute an action {#actions}


A physical skill maps to a canonical action. Its requested velocity or angle is not a measurement of how far the aircraft actually moved.

### Call and result {#actions-1}

`execute_action(scene_instance_id, agent_id, action, args) → ActionResult`. For `move_body` pass body velocities `vx/vy/vz` in m/s and `duration` in seconds; for `turn_relative` use `yaw_deg` in degrees. Check `ok`, `action`, `message`, `data` and `execution_state`.

### Confirm effect {#actions-2}

Check `supported_actions` before sending the request, then obtain a new observation. If the call times out the aircraft may already have moved; inspect state before considering another action. Compare [the example turn clamp](policies.md#turn-limit) and [backend behavior](connect-scene.md).


## EnvClient v1 method signatures {#api-signatures}

EnvClient is a Protocol. The concrete SimulatorEnvClient(service, observation_profile=None) wraps an already composed simulation service.

### start_scene

```python
start_scene(self, map_id: 'str', scene_id: 'str | None' = None) -> 'SceneInstance'
```

Request one scene instance for a configured map.

### get_or_start_scene

```python
get_or_start_scene(self, map_id: 'str', scene_id: 'str | None' = None) -> 'SceneInstance'
```

Reuse a running scene for the map, or start one when absent.

### stop_scene

```python
stop_scene(self, scene_instance_id: 'str') -> 'None'
```

Release a scene according to its recorded process ownership.

### reset_scene

```python
reset_scene(self, scene_instance_id: 'str') -> 'SceneInstance'
```

Soft-reset a scene and return its current instance description.

### health_check

```python
health_check(self) -> 'bool'
```

Return whether the environment service itself is available.

### get_observation

```python
get_observation(self, scene_instance_id: 'str', agent_id: 'str', modalities: 'list[str]') -> 'Observation'
```

Fetch canonical raw modalities for one agent in one scene.

### execute_action

```python
execute_action(self, scene_instance_id: 'str', agent_id: 'str', action: 'str', args: 'dict[str, Any]') -> 'ActionResult'
```

Execute one canonical primitive action.

| Parameter | Meaning |
|---|---|
| `map_id` | Configured map identifier, separate from a running instance |
| `scene_id` | Optional scene selection; None delegates to the service default |
| `scene_instance_id` | Running instance identifier returned in SceneInstance |
| `agent_id` | Vehicle or agent identifier matching the backend configuration |
| `modalities` | Requested canonical modalities such as rgb and depth; check capabilities first |
| `action` | Canonical primitive action supported by the environment |
| `args` | Action arguments; fields, units and coordinates follow the action contract |

## Response fields and defaults {#return-fields}

### SceneInstance

| Field | Type | Default |
|---|---|---|
| `scene_instance_id` | `str` | `required` |
| `map_id` | `str` | `required` |
| `scene_id` | `str` | `required` |
| `machine_id` | `str` | `required` |
| `control_host` | `str` | `required` |
| `control_port` | `int` | `required` |
| `settings_path` | `str | None` | `required` |
| `process_id` | `int | None` | `required` |
| `status` | `str` | `required` |
| `process_ownership` | `str` | `'local'` |
| `remote_process_id` | `int | None` | `None` |
| `settings_sha256` | `str | None` | `None` |
| `capabilities` | `SceneCapabilities | None` | `None` |

### Observation

| Field | Type | Default |
|---|---|---|
| `scene_instance_id` | `str` | `required` |
| `agent_id` | `str` | `required` |
| `modalities` | `list[str]` | `required` |
| `data` | `dict[str, Any]` | `required` |

### ActionResult

| Field | Type | Default |
|---|---|---|
| `ok` | `bool` | `required` |
| `action` | `str` | `required` |
| `message` | `str` | `''` |
| `data` | `dict[str, Any]` | `dict()` |
| `execution_state` | `dict[str, Any]` | `dict()` |
