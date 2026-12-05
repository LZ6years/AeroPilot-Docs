# Plugin JSON: declare, enable and replace

Follow a manifest into the effective catalog and verify module switches and contribution overrides.

[![Plugin JSON: declare, enable and replace](assets/chapter-10.svg)](assets/chapter-10.svg)

Read each row from left to right. [Open full size](assets/chapter-10.svg)

<details><summary>Text version of the figure</summary><ul><li>Discover → Search roots → module.json → Declarations</li><li>Assemble → plugins.json → Switches / overrides → Effective tools</li></ul></details>



## Read module.json {#manifest}


Read `module.json` when adding an implementation, not when simply turning on an installed tool. The manifest describes what discovery can register.

### Fields at the module and contribution level {#manifest-1}

| Location | Meaning |
|---|---|
| `schema_version`, `api_version` | Required; current contract uses 1 for both. |
| `id`, `contributions[]` | Required module ID and its entry declarations. Each entry has an ID, type and public name. |
| `defaults`, `options_schema` | Default options and allowed configuration values at their own scope (module or entry). |
| `entrypoint`, `validation_entrypoint` | Implementation hook and optional validation hook. Resolve file paths against the manifest directory. |
| Skill `input_schema`, `profile` | Invocation arguments and execution classification. The input schema is separate from option validation. |
| `state_views[]` | Published key, entrypoint, order and audiences for a task snapshot. |

### Read a declaration against its consumer {#manifest-2}

{{sample:manifest}}

This fragment is one entry in `example.progress`. The config references its local ID `read`, the model calls `route.read`, and discovery binds `handler.py:read`. For a complete minimal file and an actual check see [Build a skill](skills.md#new-skill); for per-entry overrides see [plugins.json](manifest.md#plugins-json). The authoritative manifest validation is in [the module contract](https://github.com/LZ6years/AeroPilot/blob/master/src/core/plugins/contracts/module.py).

### What the validator checks {#manifest-3}

Contribution IDs must be unique inside a module. Valid types are `skill`, `context`, `policy` and `knowledge`. All except knowledge require an entrypoint. Skills also require a nonempty `profile`. Skill `visibility` defaults to `model`. Use `internal` for internal calls.

Optional `prompts` target a `slot` with either `text` or `path`. Each `state_views` entry needs a `key`, an `entrypoint` and nonempty `audiences`. Optional `order` controls ordering and `display` describes presentation.

## Read plugins.json from the outside in {#plugins-json}

Open [the public configuration](https://github.com/LZ6years/AeroPilot/blob/master/configs/plugins.json). Follow one module, `skills.pixel_depth`, from discovery to the active tool. Run from the repository root: a relative search root such as `plugins` is resolved against the registry base directory (the current directory in the inspection CLI).

### A complete, intentionally small file {#plugins-json-1}

This is a **complete standalone inspection example**. It selects only pixel depth. Use a temporary file; the normal flight configuration selects additional skills and policies.

{{sample:minimal}}

The following PowerShell creates the same example in a new temporary file and reads it without changing your active config.

{{sample:saveMinimal}}

Expected source: `skills.pixel_depth/measure_pixel_depth`. Expected public name: `skill.pixel_depth.measure_pixel_depth`.

### Field reference {#plugins-json-2}

| Field path | Type and default | Effect and example |
|---|---|---|
| `roots` | Array of directory strings; omitted → `["plugins"]`. | Where to discover manifests. A root is a directory, not a module ID. |
| `modules` | Object keyed by manifest ID; omitted → empty selection. | Add a discovered ID here to configure it. An unknown configured module is an error. |
| `modules.<id>.enabled` | Boolean; omitted → `false`. | `true` permits this module to contribute entries. Discovering a manifest alone does not enable it. |
| `modules.<id>.options` | Object; omitted → module manifest defaults. | Override shared module options permitted by the **module’s** schema. |
| `modules.<id>.contributions` | Object keyed by contribution ID; omitted → no per-entry overrides. | `measure_pixel_depth` is the ID inside `skills.pixel_depth`. An unknown contribution ID is an error. |
| `…contributions.<entry>.enabled` | Boolean; omitted → `true` **inside an enabled module**. | `false` removes only this entry from the effective set. |
| `…contributions.<entry>.options` | Object; omitted → contribution defaults. | Override entry-level settings permitted by the **contribution’s** schema. These do not substitute for module options. |
| `extends` | Optional path string or list of paths. | An advanced config may inherit another. Relative parent paths are resolved from the child file. The loader merges parents in order, then the child. Inspect effective values after removing an override. |

### What to add, change or remove {#plugins-json-3}

- **Add an installed module:** take the ID from its `module.json`, list it under `modules` and set `enabled: true`. For a custom module outside the search roots, include its root first.
- **Change an option:** identify the owner in the manifest. For instance the fragment below belongs inside `modules["skills.place_memory"]`; `merge_horizontal_m` is measured in metres. It does not belong in pixel depth, whose tool-level options schema accepts no extra fields.
- **Disable:** set `enabled: false` at the intended level. To **remove a local parameter override**, remove just that option; any inherited value or manifest default can then take effect.
- **Check the result:** use the effective report from [the toggle exercise](manifest.md#toggle-plugin). A config error naming a module/entry usually means an ID is unknown or an option fails its schema. Restore the last valid change and run the check again.

{{sample:moduleOpt}}

### Three names you will see together {#plugins-json-4}

`skills.pixel_depth` is the module you enable. `measure_pixel_depth` is the contribution ID used by the config. `skill.pixel_depth.measure_pixel_depth` is the name the model calls. Neither `pixel_x` nor `pixel_y` is a startup option: both are supplied at call time. [Trace the interface](skills.md#tool-call).

## Turn pixel-depth measurement off and on {#toggle-plugin}

**Goal:** hide `skill.pixel_depth.measure_pixel_depth` from the next task, verify the change, and put it back. All three methods below edit **the same `configs/plugins.json`**. Pick one method. Run commands at the checkout root in the activated environment.

### Before you change it {#toggle-plugin-1}

Record the current state and keep a copy of any custom settings. The shipped profile enables `skills.pixel_depth`. If yours was already disabled, restore its original state at the end.

{{sample:list}}

Look for `id = skills.pixel_depth` and `enabled = True` in the PowerShell output.

### Choose an editing method {#toggle-plugin-2}

| Method | Disable | Save and verify |
|---|---|---|
| **CLI** | Run the commands below with the **module ID**. | The change command returns the saved revision; the following list should show `False`. |
| **Web** | In Settings, open **Module configuration**. Search the catalog for `skills.pixel_depth` and turn off its module switch. | Click **Validate**, then **Save new version**. Reload and search again. The switch should remain off. |
| **Manual JSON** | Open `configs/plugins.json`. Inside `modules` change only `skills.pixel_depth.enabled` to `false`. | Save valid JSON, run the list again and inspect the effective tool set below. |

{{sample:disable}}

**Manual fragment — inside the existing `modules` object.** If this module already has options or contributions, keep them; change its boolean only.

{{sample:modOff}}

### Prove that the tool disappeared {#toggle-plugin-3}

{{sample:inspect}}

With the shipped configuration, the count goes from **1 to 0** when disabled. This is a local registry and entrypoint check. No model or simulator call is made. A running task keeps its frozen configuration; start a new task to use the change. If Web was open during a manual edit and rejects a stale save, reload the new revision before reapplying the edit.

### Restore and distinguish a single contribution {#toggle-plugin-4}

{{sample:enable}}

Run the count again: it should return **1** when the module and its contribution are both enabled. If you used Web, switch the same module on and save a new version instead.

To keep a module enabled but hide just one entry, override its **contribution ID**. The example below is the **body of `modules["skills.pixel_depth"]`**, not an entire plugin config. The pixel-depth module provides only this one tool, so the effective tool set is empty here. In a multi-tool module, the other enabled contributions remain available.

{{sample:subOff}}

To undo just this example, remove the `measure_pixel_depth` override or set its `enabled` back to `true`. Turning the module on by itself does not override a contribution explicitly disabled inside it.

[Read the field reference](manifest.md#plugins-json) · [Try the 45° policy exercise](policies.md#turn-limit)

### Replace a public name {#toggle-plugin-5}

Disable the original read contribution and enable the new provider before assembling another session. The caller can still use the same tool name. [Verify the replacement in the offline demo](skills.md#tool-call).


## Read every field in the waypoint example {#field-guide}

| Field | Value / type | Meaning and omission behavior |
|---|---|---|
| `schema_version / api_version` | `1` | Manifest and plugin API versions; both must be 1 |
| `id` | `demo.route_note` | Required module ID, selected by modules in the run config |
| `contributions` | `array` | Required contribution list with unique local IDs |
| `contributions[].id` | `read` | Required local ID used for switches and option overrides |
| `type` | `skill` | Required: skill / context / knowledge / policy |
| `name` | `route.read` | Required public name used to invoke the skill |
| `description` | `string` | Describes the tool to the model and must match its behavior |
| `profile` | `read` | Required for skills; interpreted by the execution policy |
| `entrypoint` | `handler.py:read` | Required except for knowledge; locate the callable relative to the module |
| `input_schema` | `object` | Validates each invocation; empty properties plus additionalProperties:false accepts only an empty object |
| `defaults` | `object` | Defaults to empty; module and contribution have their own option scopes |
| `options_schema` | `object` | Constrains configuration options; defaults to an object schema |
| `properties` | `object` | JSON Schema property definitions; does not automatically fill defaults |
| `required` | `array` | Lists required properties; omission does not require properties |
| `additionalProperties` | `false` | Rejects undeclared fields; JSON Schema permits them when omitted |
| `minLength` | `1` | Requires at least one character; empty strings fail |

The complete example defaults checkpoint to `entrance`. The contribution options override it to `courtyard`. Call `route.read` with `{}`; the handler reads `courtyard` from effective options. Passing `{"checkpoint":"x"}` as call arguments violates input_schema. Setting the configuration option to `""` violates minLength. Use `plugins check` and `plugins call` to verify these separate failures.
