# Policies: change the rules

Lower the yaw limit, verify a rejection and locate the policy that implements the rule.

[![Policies: change the rules](assets/chapter-9.svg)](assets/chapter-9.svg)

Read each row from left to right. [Open full size](assets/chapter-9.svg)

<details><summary>Text version of the figure</summary><ul><li>Prepare input → Early history → history_compactor → context_pipeline</li><li>Execute → execution → safety.check → Handler / reject</li></ul></details>



## Four policy roles {#policies}


Policies determine the rules around skills. Start by naming the decision you want to change, then select its role.

### Four roles and their boundaries {#policies-1}

| Role | Input → output | What to inspect |
|---|---|---|
| `execution` | Tool definition/invocation → runtime contract and invocation | Which calls can run together, whether a handler was entered |
| `safety` | Proposed action and limits → reviewed action/intervention | Requested versus reviewed angle or velocity |
| `context_pipeline` | Observations, history and state → model messages | Actual request content |
| `history_compactor` | Earlier history → validated summary | Association with the summarized source |

### Tune or replace {#policies-2}

The shipped implementations are in `plugins/policies/uav_execution`, `uav_safety` and `default_context`. Change an option for a numerical bound, for example the [45° turn limit](policies.md#turn-limit). To change the decision rule itself, follow [the offline replacement example](policies.md#replace-policy) and inspect both an allowed and a denied invocation.


## Limit a single yaw request to 45° {#turn-limit}

**Question:** which setting changes the permitted angle? The active safety override in `configs/plugins.json` is **90°**. `configs/host.json → native_actions.yaw_step_deg` is **30°**, the default step for a native turn. Changing the Host default alone would not impose a 45° limit on an explicitly requested 60° turn.

### Find the right field {#turn-limit-1}

| Owner | Setting | Unit / missing override |
|---|---|---|
| Safety contribution | `modules["policies.uav_safety"].contributions.safety.options.max_yaw_step_deg` | Degrees, positive number. The module manifest defaults to 30°; the shipped daily config overrides it to 90°. |
| Host | `native_actions.yaw_step_deg` | Degrees. Controls the default native yaw step. Leave it at 30° for this exercise. |

This is an **option fragment** for the existing `safety.options` object. Keep velocity, duration and scan-budget settings beside it.

{{sample:safeFrag}}

### Try the change in a temporary copy {#turn-limit-2}

Run in an activated environment at the repo root. Keep the same PowerShell open for both blocks. The first block copies the daily profile and changes just the angle in its copy.

{{sample:safePrepare}}

The next block reads the effective plugin options, constructs the shipped safety supervisor, and sends one turn at a time to its step-review method. It prints the reviewed angle without starting the service or sending any device command.

<a href="../assets/check_turn.py" download="check_turn.py">Download the review script</a> into your current checkout root as a temporary exercise file. Then run:

{{sample:runDownloaded}}

<details markdown="1">
<summary>Read the same code or paste it directly</summary>

{{sample:safeProbe}}

</details>

**Expected for this copy:**

{{sample:safeExpected}}

The reviewer preserves values inside the bound and clips an oversized positive or negative yaw. The policy also constrains the tool schema: a request passing through normal tool argument validation can be rejected before reaching this review. The probe tests the review stage directly. Each turn uses a fresh supervisor so previous turns do not spend its scan budget.

### Apply and restore {#turn-limit-3}

To use the change on future tasks, edit only the same field in the real `configs/plugins.json`, save, run the registry check in [the plugin guide](manifest.md#toggle-plugin), and create a **new task**. To check the real effective angle offline, rerun the second block with `$trial = 'configs/plugins.json'` first. Restore the exact previous override (90° for the shipped profile). Removing it from the unlayered shipped profile would fall back to 30°, not 90°. If you only ran the temporary exercise, your active profile does not need restoration.

[Read the option scopes](manifest.md#plugins-json) · [See where a tool invocation starts](skills.md#tool-call)

## Write and replace a policy {#replace-policy}


Use the offline extension demo to implement a rule that rejects calls carrying a true `deny` flag. This is a demo policy for route skills, not a flight-safety replacement suitable for deployment.

### Declare and bind the role {#replace-policy-1}

In `demos/plugin_extensions/policies/module.json` inspect the `policy` contribution named `safety`. Its entrypoint `factory.py:safety` takes keyword-only `options` and `resources` and returns a Safety instance. The example execution policy's `invoke` calls `self.safety.check(invocation)` before `execute()`.

### Verify and replace {#replace-policy-2}

{{sample:policycheck}}

An ordinary read succeeds. The request with `deny` raises ValueError before the handler runs. To replace a role in your own config, disable the old contribution and enable your new module with that role name, then validate contracts. Start a fresh task; verify exactly one enabled provider for the role and inspect the observed rejection.

### Implement the check {#replace-policy-3}

The factory returns the following object. The execution policy invokes its check before the handler, so raising an exception rejects the call.

~~~python
class Safety:
    def check(self, invocation):
        if invocation.args.get('deny'): raise ValueError('Rejected by example safety')
~~~
