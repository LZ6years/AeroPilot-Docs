# AirSim and UnrealCV

Trace two backend paths for one movement request and decide when changing the map is enough.

[![AirSim and UnrealCV](assets/chapter-12.svg)](assets/chapter-12.svg)

Read each row from left to right. [Open full size](assets/chapter-12.svg)

<details><summary>Text version of the figure</summary><ul><li>AirSim → uav.move_body → Controller / vehicle → Velocity / pose</li><li>UnrealCV → uav.move_body → Camera or actor → Target pose</li></ul></details>



## Connect a simulation scene {#connect-scene}

**Interface → integration → environment.** First decide whether you are changing the map for a supported backend or teaching the system a new protocol.

<div class="flow environment"><strong>From profile to observation</strong><ol><li><b>Map profile</b><span>scene ID · executable · launch method · protocol</span></li><li><b>EnvClient</b><span>start scene → identify scene instance</span></li><li><b>Backend adapter</b><span>Translate requests to AirSim or UnrealCV</span></li><li><b>Scene</b><span>Return action feedback and the requested observation</span></li></ol></div>

### Another map on a supported backend {#connect-scene-1}

Use the [CityEnviron template](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/maps/cityenviron_win64.json) as an example. Create a personal map in Web following [Windows first flight](first-flight.md). The profile’s `map.root` and `map.launch.windows` locate the executable, `map.control.protocol` selects AirSim, and `map.airsim.vehicle_name` / `camera_name` identify the vehicle and camera. Use the names supported by the scene. Copying the same camera or initial state to an unrelated map is not a validation.

After saving that profile, inspect the local file in PowerShell:

{{sample:mapView}}

Check that the ID, executable and camera match your actual scene. Use the CLI to check visibility and session status:

{{sample:sceneCheck}}

Select this map as the default and run `aeropilot map start` to launch a managed scene. Confirm readiness and a matching observation in the workbench before asking for motion. When finished, `aeropilot map stop` closes the managed scene. If a profile exists but the scene does not become ready, check its executable, protocol and camera before changing Agent code.

### A backend with a new protocol {#connect-scene-2}

An additional map JSON can describe an environment supported by an existing adapter. For a new protocol the integration must also implement the backend action and observation translation and be wired into the simulator service. Callers continue using the [public environment contract](interfaces.md). Validate scene lifecycle, observation format, and action receipts independently. A service health response alone does not confirm a camera image or an executed motion.

The Device SDK box in the [five-layer diagram](index.md#index-5) describes a possible extension; this guide makes no hardware-flight verification claim.

### Follow one action through two adapters {#connect-scene-3}
<div class="flow environment alternatives"><strong>uav.move_body → canonical move_body</strong><ol><li><b>AirSim path</b><span>AirSim backend → chosen controller → body velocity command or pose update</span></li><li><b>UnrealCV path</b><span>UnrealCV backend → camera/actor controller → target pose update</span></li><li><b>Check</b><span>ActionResult + next Observation, same instance and agent</span></li></ol></div>

Compare [AirSim](connect-scene.md#airsim), [UnrealCV](connect-scene.md#unrealcv) and [the backend checklist](backend.md).

## AirSim adapter {#airsim}


Choose AirSim when the scene contains the AirSim endpoint that matches your map profile. Select its control strategy deliberately; a pose-driven camera and a paused multirotor execute motion differently.

### Connect a CityEnviron vehicle {#airsim-1}

In the CityEnviron template, `map.control.protocol=airsim`, `map.airsim.mode=Multirotor` and `control_strategy=paused_multirotor`. Vehicle `Drone1` and camera `front_center` must exist in the scene settings. Check camera dimensions and initial NED pose against the profile. [Local map setup](unreal-scene.md#local-map).

### Follow a movement and check its result {#airsim-2}

The runtime passes `move_body` with body velocities and duration. AirSim selects a controller for the configured strategy; the multirotor action implementation calls `moveByVelocityBodyFrameAsync`. A kinematic strategy changes pose instead. Inspect the instance capabilities, action receipt and next pose/RGB. If RPC connects but frames are blank, inspect the requested vehicle/camera rather than changing the Agent policy. [AirSim controllers](https://github.com/LZ6years/AeroPilot/tree/master/src/adapters/airsim).


## UnrealCV adapter {#unrealcv}


Choose UnrealCV for a packaged scene with its UnrealCV service enabled. Its camera/actor pose controls differ from multirotor flight.

### Identify the endpoint and target {#unrealcv-1}

The [UnrealZoo template](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/maps/unrealzoo_collection.json) selects `map.control.protocol=unrealcv`. Its UnrealCV block has host, port 9010, camera ID 0, width/height 256 and FOV 90. These are template values; check them against your scene. The backend defaults to camera control unless `control_target` requests actor control.

### Follow the same move {#unrealcv-2}

For `move_body` the backend reads the canonical velocity/duration and delegates to the UAV adapter. In camera mode location/rotation commands address `/camera/<id>` via UnrealCV. Its advertised actions include `move_body`, `turn_relative` and `set_pose`; it reports `requires_takeoff=false`. Confirm the intended camera moved using a fresh pose and image. A location-update message alone cannot establish that a goal was reached. [Backend dispatch](https://github.com/LZ6years/AeroPilot/blob/master/src/sim_server/backends/unrealcv_backend.py).
