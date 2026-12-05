# Architecture and one flight

Locate the workbench, tools and simulator, then follow an instruction to its next observation.

<span id="index"></span>

Select a block in the diagram or use the function links below. Web and CLI use Operator API; the runtime connects to the scene through EnvClient.

<div class="map-hotspots"><img src="assets/framework.png" width="5600" height="2000" alt="Five-layer architecture"><a href="first-flight/#workbench" title="User layer" aria-label="User layer" style="left:0.893%;top:2.500%;width:11.429%;height:88.000%"></a><a href="model/" title="Models" aria-label="Models" style="left:13.929%;top:14.500%;width:35.357%;height:10.000%"></a><a href="model/#decision" title="AgentLoop" aria-label="AgentLoop" style="left:13.929%;top:28.500%;width:17.857%;height:24.000%"></a><a href="history/" title="Session history" aria-label="Session history" style="left:32.500%;top:28.500%;width:17.679%;height:24.000%"></a><a href="skills/" title="Skills" aria-label="Skills" style="left:14.821%;top:65.000%;width:10.714%;height:24.500%"></a><a href="context/" title="Context" aria-label="Context" style="left:27.143%;top:65.000%;width:10.893%;height:24.500%"></a><a href="policies/" title="Policies" aria-label="Policies" style="left:38.571%;top:65.000%;width:10.714%;height:24.500%"></a><a href="manifest/#plugins-json" title="Module assembly" aria-label="Module assembly" style="left:13.929%;top:91.000%;width:36.071%;height:6.500%"></a><a href="interfaces/" title="EnvClient" aria-label="EnvClient" style="left:51.964%;top:2.500%;width:14.821%;height:93.500%"></a><a href="connect-scene/" title="Environment integration" aria-label="Environment integration" style="left:67.857%;top:2.500%;width:14.643%;height:93.500%"></a><a href="unreal-scene/" title="Environment layer" aria-label="Environment layer" style="left:83.750%;top:2.500%;width:15.179%;height:93.500%"></a></div>

[Open the original figure](assets/framework.png)

**Fly once** → [Windows first flight](first-flight.md)　 **Build a tool** → [Create a skill](skills.md#new-skill)　 **Change a map or protocol** → [Compare both paths](connect-scene.md)

### 1. User entry points {#index-1}

Save a profile, run a flight, or evaluate a dataset.

[Web workbench](first-flight.md#workbench) · [Interactive CLI](terminal.md) · [Shared settings](terminal.md#web-cli) · [Benchmark runner](runner.md)

### 2. Agent and pluggable modules {#index-2}

Choose by the change you want: call a tool, supply information, or change an execution rule.

[Models](model.md) · [AgentLoop](model.md#decision) · [Session history](history.md) · [Skills](skills.md) · [Context](context.md) · [Model-visible state](context.md#state-view) · [Policies](policies.md) · [Module declaration](manifest.md) · [Runtime config](manifest.md#plugins-json)

### 3. Unified interface {#index-3}

Use scene, observation and action contracts; distinguish the two API callers.

[Which API?](interfaces.md) · [Scenes](interfaces.md#scenes) · [Observations](interfaces.md#observations) · [Actions](interfaces.md#actions)

### 4. Environment integration {#index-4}

Trace an action into an existing adapter or identify the work for a new protocol.

[Backend comparison](connect-scene.md) · [AirSim](connect-scene.md#airsim) · [UnrealCV](connect-scene.md#unrealcv) · [New protocol](backend.md)

### 5. Running environments {#index-5}

Locate the actual scene and camera. Device SDK is an extension direction.

[Scene package](unreal-scene.md) · [Local map](unreal-scene.md#local-map) · [Remote SSH](unreal-scene.md#ssh-map) · [Device SDK](unreal-scene.md#devices)

### Follow one instruction {#index-6}

[See the runtime sequence](index.md#instruction) · [Configuration index](config-map.md) · [Troubleshoot a symptom](config-map.md#diagnose)

## One flight instruction {#instruction}


A task starts with an instruction and a scene. Use this sequence to find which component handles the next event.

[![Flight sequence](assets/system-overview.svg)](assets/system-overview.svg)

### Follow an actual call {#instruction-1}

At D02 the selected pixel on the umbrella measures 6.2 m. D03 requests `uav.move_body` with `vy=-1 m/s` for `1.5 s`. The runtime reviews this physical call; the environment reports a position update. D04 uses the new observation to inspect the gap beside the canopy.

[Watch D03](https://lz6years.github.io/AeroPilot-Docs/?case=umbrella&t=7.36#episode). To check your own flight, follow the [run ID](history.md#inspect-run).
