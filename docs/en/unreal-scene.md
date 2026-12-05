# Scenes, local maps and remote maps

Check local and SSH scene paths and verify that a first observation arrives.

[![Scenes, local maps and remote maps](assets/chapter-14.svg)](assets/chapter-14.svg)

Read each row from left to right. [Open full size](assets/chapter-14.svg)

<details><summary>Text version of the figure</summary><ul><li>Local → Windows EXE → Scene instance → First image</li><li>Remote → SSH / Linux path → Service / tunnel → First image</li></ul></details>



## Prepare an Unreal scene {#unreal-scene}


A map JSON cannot supply a missing scene binary. Before creating a profile, locate the executable and confirm that the Unreal package contains the backend you intend to use.

### Windows CityEnviron layout {#unreal-scene-1}

Download both volumes and extract from `.001` as shown in [Windows first flight](first-flight.md). Find `CityEnviron/Binaries/Win64/CityEnviron.exe` beneath the extracted `WindowsNoEditor` directory. The disk letter and scene parent directory are yours to choose.

<div class="flow environment"><strong>Directory → configuration</strong><ol><li><b>WindowsNoEditor</b><span>map.root or AEROPILOT_CITYENVIRON_ROOT</span></li><li><b>CityEnviron/Binaries/Win64/CityEnviron.exe</b><span>map.launch.windows</span></li><li><b>Scene vehicle and camera</b><span>map.airsim.vehicle_name / camera_name</span></li></ol></div>

Use `Test-Path` on the actual executable. Then proceed to [create a map](unreal-scene.md#local-map). Verify simulator connection and image acquisition separately after launching.


## Create a local map {#local-map}


Create a profile in the personal map directory when an existing simulator backend should load a different scene.

### Start from the template {#local-map-1}

Select CityEnviron in the Web map form. Enter local ID `cityenviron_win64` and choose the extracted executable. Save and set it as the default. The actual private file is `configs/maps/cityenviron_win64.json`. The bundled template uses `map.scene_id=cityenviron`, a local direct connection and a managed launcher.

{{sample:mapView}}

### Three checkpoints {#local-map-2}

**Saved:** `aeropilot map list` shows the ID. **Started:** `aeropilot map start` resolves an active instance; inspect `aeropilot status` for scene/connection problems. **Observed:** a fresh frame from the selected vehicle and camera appears in the workbench. For an unrelated map check its validated initial pose (`position_m` in NED metres, unit quaternion `orientation_xyzw`) instead of copying CityEnviron coordinates.


## Connect a remote map {#ssh-map}


Use an SSH map when the executable and simulator live on a Linux host. The CLI and Web still run in your local workspace.

### Separate local paths from remote paths {#ssh-map-1}

Use [the SSH template](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/maps/remote_ssh.json). `map.connection` selects `remote` and `ssh_tunnel`; `map.ssh` describes the SSH host, port, user and key path on the client. Its `launch.linux_executable`, `remote_run_root` and remote settings-template path refer to Linux storage. Replace the example host and directories with your values. Keep private keys out of public configs and logs.

### Verify in stages {#ssh-map-2}

Check SSH connectivity and remote executable permissions first. Save the profile through Web and confirm its ID in `map list`. When authorized to launch that scene, check tunnel/service readiness and a new observation for the selected vehicle/camera. If the map is listed but the scene is unavailable, verify the remote path was not converted to a Windows path. The template is an example, not a live remote test.


## Device SDK boundary {#devices}


The Device SDK box marks an integration opportunity. This review supplies a simulated first flight and an offline device-client example; it does not certify a physical aircraft.

### Start with a narrow contract {#devices-1}

The route demo shows a client owning its SDK, command IDs and receipts. Examine [demos/route_skill](https://github.com/LZ6years/AeroPilot/tree/master/demos/route_skill) and try `python demos/route_skill/demo.py --route entrance courtyard`. Its demo mode records progress without moving hardware.

### Before claiming device support {#devices-2}

Establish device ownership and command deduplication, distinguish accepted from completed and unknown, validate units, timeouts, cancellation and evidence after movement. Hardware-specific setup instructions belong here only for a verified device and configuration. [Action result boundary](interfaces.md#actions).
