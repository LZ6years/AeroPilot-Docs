# Models and a decision round

Distinguish a reachable endpoint from a working tool and trace one request to its receipt.

[![Models and a decision round](assets/chapter-5.svg)](assets/chapter-5.svg)

Read each row from left to right. [Open full size](assets/chapter-5.svg)

<details><summary>Text version of the figure</summary><ul><li>Request → Task and history → Context and tools → Model selects call</li><li>Runtime → Name and args → Check and execute → Receipt and view</li></ul></details>



## Connect a model {#model}


Use a model profile to choose the provider for new tasks. Keep the local profile ID separate from the provider's model identifier.

### From profile to endpoint {#model-1}

In `configs/models/<id>.json`, `display_name` labels the profile, `model_name` goes to the provider, `base_url` is its API root, and `api_protocol` selects `chat_completions` or `responses`. Choose a model that accepts both images and tool calls. [Public model template](https://github.com/LZ6years/AeroPilot/blob/master/configs/examples/models/main.json).

### Save, select and test {#model-2}

Use [the model form](first-flight.md#workbench), set the default, then run `aeropilot model test`. A successful text probe checks basic reachability and credentials. If it fails, compare base URL, protocol, model name and key with the provider's settings. Keep the local profile with its secret out of Git. A new run is needed to check vision and tool invocation.


## One decision round {#decision}


One decision is a model response within a task. Several decisions can use the same observation, for instance measuring depth before moving.

### What goes in and what comes out? {#decision-1}

The context pipeline builds model input from the instruction, current state and selected history. Enabled tools supply their names and argument schemas. The model proposes calls; execution policy routes them, safety reviews physical actions, and the runtime records tool results. A physical operation can produce the observation used by the next decision.

<div class="flow"><strong>Recorded umbrella flight</strong><ol><li><b>D02 · Inspect</b><span>obs_0001 → pixel depth 6.2 m</span></li><li><b>D03 · Act</b><span>uav.move_body → location updated</span></li><li><b>D04 · Decide again</b><span>obs_0002 → turn left to inspect the gap</span></li></ol></div>

### Which change affects a decision? {#decision-2}

Add a callable capability in [Skills](skills.md). Add information without an extra tool call in [Context](context.md). Change execution and limits in [Policies](policies.md). Verify a change against the call and its resulting observation, not the intent text alone.
