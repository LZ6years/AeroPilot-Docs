# CLI, workspace and sessions

Find a map saved in Web, start a conversation, hand off control and release the scene.

[![CLI, workspace and sessions](assets/chapter-3.svg)](assets/chapter-3.svg)

Read each row from left to right. [Open full size](assets/chapter-3.svg)

<details><summary>Text version of the figure</summary><ul><li>Profiles → Web form → Map JSON → CLI lists ID</li><li>Handoff → CLI chat → /web → Web session</li><li>Release → /quit → Release CLI → map stop</li></ul></details>



## Interactive CLI {#terminal}


Run commands at the checkout root in the activated environment.

### Start a conversation {#terminal-1}

`aeropilot map list` lists the saved profiles. `aeropilot map start` starts the default managed map. `aeropilot chat` uses the active scene or starts the default one. Wait for scene readiness, record the session and run IDs, then enter a flight instruction.

### Handoff and stop {#terminal-2}

In chat, `/web` opens the browser and `/quit` releases terminal control. `aeropilot map stop` closes the managed scene or releases the external connection according to ownership. Check `aeropilot status` before starting another scene. [Where the defaults come from](terminal.md#web-cli).


## Web and CLI share a workspace {#web-cli}

**User layer.** Suppose you picked CityEnviron in the browser. Before starting any flight, you can verify that the terminal sees the same saved map.

<div class="flow user"><strong>Follow a saved selection</strong><ol><li><b>Web form</b><span>Save a profile and choose Set as default</span></li><li><b>Operator API</b><span>Write the profile and workspace selection</span></li><li><b>CLI in this workspace</b><span>List the saved map; chat uses the selected defaults</span></li></ol></div>

1. From the installed checkout open `aeropilot web`. Follow the [first-flight form walkthrough](first-flight.md) to save a model and a map. Set each as default.
2. In the **same checkout**, run the block below. The identifiers should match the profiles selected in Web. Both file checks should print `True`; locate the map ID in the CLI output.

{{sample:wsCheck}}

3. `aeropilot chat` uses the active scene or starts the default one. Wait for readiness before typing a flight instruction. Use `aeropilot status` to inspect the session.

Saving the form writes configuration. Starting a scene and receiving an image are later checks. If Web and CLI disagree, check the checkout, which local service you connected to, and whether you saved the draft and set the default. A running task keeps its frozen settings. [Where are the files?](config-map.md) · [See the two APIs on the overview](index.md#index-3).
