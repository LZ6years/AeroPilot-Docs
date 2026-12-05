# Skills: call, compose and build

Trace a nested tool call, then declare, enable and test your own read-only skill.

[![Skills: call, compose and build](assets/chapter-7.svg)](assets/chapter-7.svg)

Read each row from left to right. [Open full size](assets/chapter-7.svg)

<details><summary>Text version of the figure</summary><ul><li>Discovery → example.progress → read → route.read → handler.py:read</li><li>Composition → route.advance → Child route.read → waypoint_index: 1</li><li>New skill → Describe arguments → Implement and enable → Inspect result</li></ul></details>

## Follow a parent and child call {#nested-call}

Open `demos/plugin_extensions/demo.py`. The first call to `route.read({})` returns `{"waypoint_index":0}`. The handler for `route.advance({})` then advances the task object and invokes `route.read`. Its return value appears inside `composite.child` as `{"waypoint_index":1}`.

Discovery uses `example.progress` to identify the module and `read` to apply its contribution switch. At invocation time the model uses the public name `route.read`. Inspect `session.invoker.audit`: the demo asserts that the third record’s `parent_id` equals the second record’s `id`. The return values show progress changing; the parent reference identifies who called whom.

## Built-in skill catalog {#skills}


Use a skill when the model must choose an operation. A manifest under `plugins/skills` declares the public name and its arguments; the runtime exposes the enabled contributions.

### Read the catalog by capability {#skills-1}

| Capability | Example | Result to inspect |
|---|---|---|
| Motion | `uav.move_body`, `uav.turn_relative` | Reviewed motion, receipt and new view |
| Perception | `skill.pixel_depth.measure_pixel_depth` | Selected pixel, observation ID, ray range |
| Memory | `skill.place_memory.save_place`, `list_places`, `inspect_place` (same prefix) | Saved reference or historical evidence |
| Knowledge | `knowledge.load` | Named operational guidance |
| Task control | `runtime.update_plan`, `runtime.report_completed`, `runtime.report_blocked` | Revised plan or evidence for termination |

### See what this checkout enables {#skills-2}

From the repository root run `aeropilot plugins check --config configs/plugins.json --contracts`. Compare the report’s `source` and `name` with the manifest. To change availability use [plugin switches](manifest.md#toggle-plugin); to add an operation use [a new skill](skills.md#new-skill).


## Follow one tool call {#tool-call}

**Question:** how does `route.read` become a Python call, and where is the result? Run the existing offline demo, then read its declaration backwards from the output. No API key, map or device is required.

### Run it first {#tool-call-1}

{{sample:demo}}

**Expected values, in order:**

{{sample:demoOut}}

The first read sees waypoint index 0. Next, `route.advance` increments the shared state and calls `route.read`, which sees index 1. In a separate session the demo replaces the read implementation. The parent still calls the same public name; the nested result now contains `implementation = external`.

### Find the three names {#tool-call-2}

| Name | Where to look | What it identifies |
|---|---|---|
| `example.progress` | Top-level `id` in `demos/plugin_extensions/feature/module.json` | Module the demo config selects. |
| `read` | One ID inside `contributions[]` | Entry to disable when replacing just the reader. |
| `route.read` | The entry’s `name` | Public callable name; routed to `handler.py:read`. |

<div class="flow"><strong>From a file on disk to a result</strong><ol><li><b>Discover</b><span>roots → module.json → example.progress</span></li><li><b>Select</b><span>modules → enabled → read contribution</span></li><li><b>Bind</b><span>route.read → handler.py:read</span></li><li><b>Call</b><span>SkillInvocation → handler → SkillResult</span></li><li><b>Inspect</b><span>ordinary.waypoint_index = 0</span></li></ol></div>

### Startup options versus arguments {#tool-call-3}

**Manifest fragment:** this is one contribution inside `contributions[]`, not a complete module file.

{{sample:manifest}}

- **`input_schema`** describes the arguments for a particular call. This demo calls `route.read` with `{}`. The handler obtains task state through `call.resources` and returns `SkillResult` with a progress snapshot.
- **`options_schema`** describes which *configuration* values can be supplied by the person enabling the module or contribution. **`defaults`** provides starting values. The feature’s read entry does not declare custom options. The pixel-depth tool is a stricter contrast: it declares an options schema that allows no extra fields, yet requires three input fields on each call.
- **Call payload example for pixel depth:** the following is a full arguments object, not a runnable offline measurement. The observation must exist in the active task and have a compatible depth frame.

{{sample:pixelArgs}}

### Change only what is needed {#tool-call-4}

To replace the reader, disable contribution `read` on `example.progress` and enable the replacement module that exports the same public name. Keep `advance` enabled. Leaving two active providers of the same public tool causes a registration conflict. The supplied demo performs this switch in memory and checks the nested audit relationship.

For a Policy, the manifest declares `type: policy` and a role such as `safety`. Its entrypoint is a factory accepting `options` and `resources`. The same demo checks a rejected invocation through its sample policy; the production angle-limit exercise is [a separate check](policies.md#turn-limit). See [the actual demo source](https://github.com/LZ6years/AeroPilot/tree/master/demos/plugin_extensions).

## Build a skill plugin from scratch {#new-skill}

**Agent layer.** Create a read-only tool that returns a configured checkpoint. This local exercise uses a separate plugin config. It requires the installed Python environment but no model, scene or device. Run all commands from the repository root.

<div class="flow agent"><strong>Your first skill</strong><ol><li><b>Declare</b><span>demo.route_note / read → route.read</span></li><li><b>Implement</b><span>handler.py:read → SkillResult</span></li><li><b>Discover and enable</b><span>roots → module switch → effective options</span></li><li><b>Call</b><span>{} → data.checkpoint = courtyard</span></li></ol></div>

### 1 · Create the module directory {#new-skill-1}

Start with an unused `docs-skill-demo` directory. Keep these files separate from production modules.

{{sample:skillMk}}

### 2 · Declare the public tool {#new-skill-2}

Save this complete file as `docs-skill-demo/route/module.json`. The module ID is `demo.route_note`, the local contribution ID is `read`, and the callable name is `route.read`. Its call accepts an empty object; the checkpoint is a configuration option.

{{sample:skillManifest}}

### 3 · Implement the entrypoint {#new-skill-3}

Save this complete file as `docs-skill-demo/route/handler.py`. The callable reads the effective option and returns structured data.

{{sample:skillHandler}}

### 4 · Enable it in a separate config {#new-skill-4}

Save this complete config as `docs-skill-demo/plugins.json`. The root is resolved from your working directory for these commands. It overrides the default `entrance` for this contribution only.

{{sample:skillConfig}}

### 5 · Prove that discovery and dispatch work {#new-skill-5}

{{sample:skillCheck}}

The report must show `demo.route_note/read`, `route.read` and `handler.py:read`. The call must return `status: ok` and `data.checkpoint: courtyard`. Change the option to another name and rerun the call to see it take effect. If discovery fails, check the root, the manifest ID and the spelling of the entrypoint.

To use the module in a daily workspace, add its root and module entry to the existing `configs/plugins.json` while preserving other roots and modules. Choose a unique public name, or intentionally disable an existing provider of the same name. Start a new task. The exercise above never edits that daily file. [Read plugin fields](manifest.md#plugins-json) · [See how the built-in demo replaces a reader](skills.md#tool-call).
