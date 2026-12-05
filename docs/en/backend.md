# Add a simulator protocol

Connect the scene, observation and action contracts to a new protocol and test each capability.

[![Add a simulator protocol](assets/chapter-13.svg)](assets/chapter-13.svg)

Read each row from left to right. [Open full size](assets/chapter-13.svg)

<details><summary>Text version of the figure</summary><ul><li>Register → Protocol ID → Dispatch and adapt → Capabilities</li><li>Validate → Start instance → Check observation → Act and release</li></ul></details>



## Add a backend protocol {#backend}


Implement a backend if the scene speaks a protocol with no registered adapter. If the protocol already exists and only the map changes, [create a profile](unreal-scene.md#local-map) instead.

### Integration boundary {#backend-1}

Use `SimulationBackend` under `src/sim_server/backends/base.py` as the implementation contract. Implement probing and capabilities, lifecycle (start/stop/reset), capture and action dispatch. Register a factory under a unique protocol name in `BackendRegistry`, following the existing AirSim/UnrealCV registrations. Set `map.control.protocol` to the same key. [Registry and backends](https://github.com/LZ6years/AeroPilot/tree/master/src/sim_server/backends).

### Acceptance sequence {#backend-2}

Use an isolated scene or fake transport. Verify ownership on shutdown, correct instance ID and supported modalities, then one deterministic action/receipt followed by a new observation. Check units and coordinate conversion at the adapter boundary. Exercise unreachable endpoint, unsupported action and ambiguous timeout; do not retry a physical command automatically. Runtime and benchmark code should still import the [public interface](interfaces.md).
