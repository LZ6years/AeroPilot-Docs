# Configuration, CLI, HTTP and diagnosis

Start with a symptom, locate the responsible profile, service or record, then look up the command or endpoint.


## Where configuration lives {#config-map}

**Start with the change you want to make.** To select a different map, change the default selection. To point the *same* map at another executable, edit its profile. To disable a skill, edit the plugin selection instead.

### Follow the files {#config-map-1}

<div class="flow"><strong>From example to recorded flight</strong><ol><li><b>Choose an example</b><span>configs/examples/{maps,models}/ · public templates</span></li><li><b>Save your profile</b><span>Web or CLI writes configs/maps/ or configs/models/</span></li><li><b>Select a default</b><span>.operator/workbench/settings.json names the profile</span></li><li><b>Start a task</b><span>The runtime also reads plugins.json and host.json</span></li><li><b>Inspect this run</b><span>The run directory preserves the configuration used</span></li></ol></div>

| File | Who writes it? | What it controls |
|---|---|---|
| `configs/examples/maps/` and `configs/examples/models/` | The project publishes examples. | Select a template before creating a personal file. Editing a template does not update an existing profile. |
| `configs/maps/<id>.json` | Map form, CLI wizard or you. | A real map. For CityEnviron, `map.root` and `map.launch.windows` locate the scene. The local ID is separate from `map.scene_id`. |
| `configs/models/<id>.json` | Model form, CLI wizard or you. | A real model profile. Its local ID comes from the filename. `model_name` is the provider’s ID; `base_url` and `api_protocol` select how to reach it. |
| `.operator/workbench/settings.json` | The workbench when you select a default, including through the CLI. | `default_model` and `default_map` refer to local profile IDs, without `.json`. |
| `configs/plugins.json` | Module page, CLI or manual edits. | Shared daily module switches and option overrides. See [the fields](manifest.md#plugins-json). |
| `configs/host.json` | Project defaults or manual edits. | Default primitive motions, stabilization and shutdown. See [default step versus safety limit](policies.md#turn-limit). |

**Example.** Saving `configs/models/first-flight.json` lets you select `first-flight` locally even if the provider’s model name is quite different. Credentials belong to that private file. The form shows whether a key exists. Keep actual profiles and keys out of Git.

### Prove which profile was used {#config-map-2}

Use the run ID from the chat session. Under `.operator/workbench/runs/<run_id>/` inspect `config/maps.json`, `config/map_revision.json` and `operator/configuration.json`. These identify the map and the task configuration. Compare the recorded revision with the saved revision, then inspect `memory/observations.jsonl` or `memory/actions.jsonl` for what followed. Selecting a new default changes a future task; an old run is inspected through its own snapshot.

[Configure a first flight](first-flight.md) · [Change a plugin without changing a map](manifest.md#toggle-plugin)

Public examples: [model](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/models/main.json) · [local CityEnviron](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/maps/cityenviron_win64.json) · [remote SSH](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/maps/remote_ssh.json). Use `chat_completions` or `responses` according to the model provider’s actual protocol.

## CLI quick reference {#cli}


Use the installed command from an activated project environment. Run `aeropilot --help` or help on a subcommand for exact flags. For an isolated checkout put `--root PATH --port PORT` before the subcommand.

### Commands by intent {#cli-1}

| Task | Command | Expected effect |
|---|---|---|
| Open the browser / inspect status | `web` / `status` | Local workbench / workspace and session state |
| Start or resume chat | `chat` or `start` | Uses an active scene or the default map |
| Configure / list maps | `map configure` / `map list` | Save a personal map / print visible IDs |
| Manage / attach / release | `map start` / `map attach` / `map stop` | Managed scene versus externally owned process |
| Configure / probe model | `model configure` / `model test` | Profile and default / short text probe |
| Inspect / switch modules | `plugins list` / `plugins enable ID` / `plugins disable ID` | Module status or new saved revision |
| Preview migration | `config migrate` | Show changes; `--apply` writes after review |
| Stop the service | `service stop` | A running scene requires explicit confirmation |

In chat use `/quit` to release the terminal. For first use follow [Windows first flight](first-flight.md) instead of trying commands in arbitrary order.


## Workbench HTTP index {#http}


Start here only if you are writing a client for the local workbench. Use `aeropilot web` or `status` to start its service; the default port is 8000. For a different port adjust the URL.

### Two read-only requests {#http-1}

{{sample:readApi}}

The first response describes the service; the second lists profiles. For module edits use the existing Web form or the revision-aware workflow: read `/api/v1/config-profiles/default`, retain its revision and save against that revision. A stale save requires reload and reconciliation. Never embed actual model keys in examples.

### Resource index {#http-2}

| Group | Purpose |
|---|---|
| Health, capabilities, workspace, settings | Identify service, workspace and defaults |
| Model / environment profiles | Configure endpoints and maps |
| Module catalog / config profiles | Discover modules, validate and save a revision |
| Conversations / sessions / runs | Follow the instruction, current connection and frozen results |
| Storage / recycle bin / service | Inspect and manage local data or service lifecycle |

See the [repository OpenAPI snapshot](assets/operator-api.openapi.json) for methods and request schemas. Compare it with the running checkout’s `/openapi.json` before coding against a resource. For flight code read [EnvClient](interfaces.md).

### HTTP methods by resource {#http-3}

Expand a resource for its methods and paths. Follow the OpenAPI definition above for request and response schemas.

<details><summary>api (15)</summary><ul><li><code>GET /api/health</code> — Health</li><li><code>GET /api/maps</code> — Maps</li><li><code>GET /api/runs</code> — Runs</li><li><code>GET /api/runs/{identity}/assets/{asset_id}</code> — Asset</li><li><code>GET /api/runs/{identity}/decisions/{decision_id}</code> — Decision</li><li><code>GET /api/runs/{identity}/decisions/{decision_id}/audit</code> — Audit</li><li><code>GET /api/runs/{identity}/timeline</code> — Timeline</li><li><code>GET /api/sessions</code> — Sessions</li><li><code>POST /api/sessions</code> — Create</li><li><code>GET /api/sessions/{identity}</code> — Session</li><li><code>DELETE /api/sessions/{identity}</code> — Close</li><li><code>POST /api/sessions/{identity}/control</code> — Control</li><li><code>GET /api/sessions/{identity}/events</code> — Events</li><li><code>POST /api/sessions/{identity}/instructions</code> — Instruction</li><li><code>GET /api/sessions/{identity}/preview.mjpeg</code> — Preview</li></ul></details>

<details><summary>capabilities (1)</summary><ul><li><code>GET /api/v1/capabilities</code> — Capabilities</li></ul></details>

<details><summary>config-profiles (5)</summary><ul><li><code>GET /api/v1/config-profiles</code> — Profiles</li><li><code>POST /api/v1/config-profiles/validate</code> — Validate Configuration</li><li><code>GET /api/v1/config-profiles/{profile_id}</code> — Revision</li><li><code>GET /api/v1/config-profiles/{profile_id}/diff</code> — Difference</li><li><code>POST /api/v1/config-profiles/{profile_id}/revisions</code> — Save Revision</li></ul></details>

<details><summary>conversations (15)</summary><ul><li><code>GET /api/v1/conversations</code> — Conversations</li><li><code>POST /api/v1/conversations</code> — Create</li><li><code>GET /api/v1/conversations/{identity}</code> — Get</li><li><code>PATCH /api/v1/conversations/{identity}</code> — Update</li><li><code>GET /api/v1/conversations/{identity}/events</code> — Events</li><li><code>POST /api/v1/conversations/{identity}/input-requests/{request_id}/answers</code> — Answer</li><li><code>GET /api/v1/conversations/{identity}/messages</code> — Messages</li><li><code>POST /api/v1/conversations/{identity}/messages</code> — Submit</li><li><code>GET /api/v1/conversations/{identity}/model-selection</code> — Selected Model</li><li><code>PUT /api/v1/conversations/{identity}/model-selection</code> — Select Model</li><li><code>POST /api/v1/conversations/{identity}/restore</code> — Restore</li><li><code>GET /api/v1/conversations/{identity}/snapshot</code> — Snapshot</li><li><code>POST /api/v1/conversations/{identity}/task-imports</code> — Upload</li><li><code>GET /api/v1/conversations/{identity}/task-imports/{import_id}</code> — Preview</li><li><code>POST /api/v1/conversations/{identity}/trash</code> — Trash</li></ul></details>

<details><summary>environment-profiles (9)</summary><ul><li><code>GET /api/v1/environment-profiles</code> — Environment Profiles</li><li><code>POST /api/v1/environment-profiles</code> — Create Environment</li><li><code>POST /api/v1/environment-profiles/import</code> — Import Environments</li><li><code>POST /api/v1/environment-profiles/import-preview</code> — Preview Environment Import</li><li><code>POST /api/v1/environment-profiles/validate</code> — Validate Environment</li><li><code>GET /api/v1/environment-profiles/{identity}</code> — Environment Profile</li><li><code>PATCH /api/v1/environment-profiles/{identity}</code> — Update Environment</li><li><code>POST /api/v1/environment-profiles/{identity}/disable</code> — Disable Environment</li><li><code>GET /api/v1/environment-profiles/{identity}/export</code> — Export Environment</li></ul></details>

<details><summary>environments (1)</summary><ul><li><code>GET /api/v1/environments</code> — Environments</li></ul></details>

<details><summary>health (1)</summary><ul><li><code>GET /api/v1/health</code> — Health</li></ul></details>

<details><summary>model-profiles (4)</summary><ul><li><code>GET /api/v1/model-profiles</code> — Model Profiles</li><li><code>POST /api/v1/model-profiles</code> — Create Model</li><li><code>POST /api/v1/model-profiles/test</code> — Test Model</li><li><code>PATCH /api/v1/model-profiles/{identity}</code> — Update Model</li></ul></details>

<details><summary>module-catalog (1)</summary><ul><li><code>GET /api/v1/module-catalog</code> — Catalog</li></ul></details>

<details><summary>path-browser (1)</summary><ul><li><code>POST /api/v1/path-browser/list</code> — Browse</li></ul></details>

<details><summary>recycle-bin (3)</summary><ul><li><code>GET /api/v1/recycle-bin</code> — Listing</li><li><code>POST /api/v1/recycle-bin/{kind}/{identity}/restore</code> — Restore</li><li><code>POST /api/v1/recycle-bin/{kind}/{identity}/trash</code> — Trash</li></ul></details>

<details><summary>runs (14)</summary><ul><li><code>GET /api/v1/runs</code> — Runs</li><li><code>GET /api/v1/runs/import-sources</code> — Import Sources</li><li><code>POST /api/v1/runs/imports</code> — Import Run</li><li><code>POST /api/v1/runs/imports/upload</code> — Upload Run</li><li><code>GET /api/v1/runs/{identity}/activity</code> — Activity</li><li><code>GET /api/v1/runs/{identity}/assets/{asset_id}</code> — Asset</li><li><code>GET /api/v1/runs/{identity}/configuration</code> — Configuration</li><li><code>GET /api/v1/runs/{identity}/decisions/{decision_id}</code> — Decision</li><li><code>GET /api/v1/runs/{identity}/decisions/{decision_id}/audit</code> — Audit</li><li><code>GET /api/v1/runs/{identity}/decisions/{decision_id}/context</code> — Context</li><li><code>GET /api/v1/runs/{identity}/evaluation</code> — Evaluation</li><li><code>GET /api/v1/runs/{identity}/invocations</code> — Invocations</li><li><code>GET /api/v1/runs/{identity}/process</code> — Process</li><li><code>GET /api/v1/runs/{identity}/timeline</code> — Timeline</li></ul></details>

<details><summary>service (1)</summary><ul><li><code>POST /api/v1/service/stop</code> — Stop Service</li></ul></details>

<details><summary>sessions (6)</summary><ul><li><code>GET /api/v1/sessions</code> — Sessions</li><li><code>POST /api/v1/sessions</code> — Create</li><li><code>GET /api/v1/sessions/{identity}</code> — Get</li><li><code>DELETE /api/v1/sessions/{identity}</code> — Close</li><li><code>POST /api/v1/sessions/{identity}/controls</code> — Control</li><li><code>GET /api/v1/sessions/{identity}/preview.mjpeg</code> — Preview</li></ul></details>

<details><summary>settings (2)</summary><ul><li><code>PUT /api/v1/settings/default-model</code> — Default Model</li><li><code>GET /api/v1/settings/runtime-summary</code> — Runtime Summary</li></ul></details>

<details><summary>storage (4)</summary><ul><li><code>GET /api/v1/storage/items</code> — Storage Items</li><li><code>POST /api/v1/storage/scan</code> — Scan</li><li><code>POST /api/v1/storage/{kind}/{identity}/cleanup</code> — Cleanup</li><li><code>POST /api/v1/storage/{kind}/{identity}/preview</code> — Cleanup Preview</li></ul></details>

<details><summary>workspace (5)</summary><ul><li><code>GET /api/v1/workspace</code> — Workspace</li><li><code>GET /api/v1/workspace/current</code> — Current Conversation</li><li><code>PUT /api/v1/workspace/current/{identity}</code> — Choose Conversation</li><li><code>PUT /api/v1/workspace/defaults/{kind}/{identity}</code> — Set Default</li><li><code>GET /api/v1/workspace/map-templates</code> — Map Templates</li></ul></details>

## Troubleshoot by symptom {#diagnose}


Start with the first failed checkpoint. Make one change and repeat that checkpoint before testing a later layer.

### Match a symptom to a page {#diagnose-1}

| Symptom | First check | Next page |
|---|---|---|
| Web and CLI show different profiles | Same workspace, port, saved revision and default IDs? | [Workspace](terminal.md#web-cli) |
| Text model probe fails | Base URL, protocol, provider ID and profile key | [Model](model.md) |
| A module is on but a tool is missing | Was its individual contribution disabled? Inspect effective registry. | [Plugin config](manifest.md#plugins-json) |
| Route progress absent from model input | Does the provider publish a model-audience snapshot and does the pipeline include it? | [State view](context.md#state-view) |
| Map is saved but no scene is ready | Executable on the correct machine? Correct backend and ownership? | [Scene lifecycle](interfaces.md#scenes) |
| No useful frame after connection | Supported modality and correct vehicle/camera? | [Observation](interfaces.md#observations) |
| Action acknowledged but goal missed | Compare reviewed command, measured motion and next image. | [Run records](history.md#inspect-run) |

### Record enough to reproduce the failure {#diagnose-2}

Keep the local map/model IDs, configuration revision, session/run ID, decision ID, observation ID and tool call ID. Share a redacted excerpt from that event; omit credentials and private host paths.
