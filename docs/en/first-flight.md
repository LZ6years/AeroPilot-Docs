# Windows first flight and workbench

Prepare a scene, check the model and map in the workbench, then start a flight from the terminal.

Cloning the AeroPilot application and downloading its Releases require a GitHub account with access to the private code repository. Run application commands in that checkout.

[![Windows first flight and workbench](assets/chapter-2.svg)](assets/chapter-2.svg)

Read each row from left to right. [Open full size](assets/chapter-2.svg)

<details><summary>Text version of the figure</summary><ul><li>Prepare scene → Download parts → Extract .001 → Locate EXE</li><li>Workbench → Save model → Test endpoint → Set default</li><li>First flight → Save map → aeropilot chat → Observe and act</li></ul></details>



## Your first Windows flight {#first-flight}

**Goal:** configure a model and a CityEnviron map in the Web workbench, then ask the aircraft to take off from the terminal. Run the commands in a Conda-enabled PowerShell at the checkout root unless a step says otherwise.

### 1 · Prepare the scene {#first-flight-1}

Use 64-bit Windows, a GPU that can run the Unreal scene, [Git](https://git-scm.com/downloads/win), [Conda](https://www.anaconda.com/docs/getting-started/miniconda/install), [7-Zip](https://www.7-zip.org/) and, for a source build, [Node.js 22.12+ with npm](https://nodejs.org/en/download). Your model endpoint must support image inputs and tool calls.

Download both CityEnviron volumes from [AirSim for Windows v1.8.1](https://github.com/microsoft/AirSim/releases/tag/v1.8.1-windows): [volume 1](https://github.com/microsoft/AirSim/releases/download/v1.8.1-windows/CityEnviron.zip.001) and [volume 2](https://github.com/microsoft/AirSim/releases/download/v1.8.1-windows/CityEnviron.zip.002). Place them together and extract from `.001`. Keep the scene outside the checkout if convenient.

{{sample:paths}}

**Check:** you can locate the actual `CityEnviron.exe`. You will enter the executable path in the Web map form.

### 2 · Install and open the workbench {#first-flight-2}

From the parent directory of your future checkout:

{{sample:install}}

**Check:** help lists commands including `chat`, `map` and `plugins`. In the same activated environment, build the frontend and open the local workbench:

{{sample:web}}

A Windows package containing the prebuilt frontend can go directly to `aeropilot web` after the Python installation. **Check:** your browser shows the local workbench. The research website and its Docs do not start any services on your machine.

### 3 · Add a model, then a map {#first-flight-3}

1. Open **Settings → Models → Add model**. Give the profile a local name, enter the provider’s model ID, base URL, protocol and API key. Save, test the connection, then set it as default. A successful text reply verifies basic connectivity.
2. Open **Maps**, choose the CityEnviron template, and create a map. Set its ID to `cityenviron_win64`. Under connection and launch, keep local managed launch and enter the full path to `CityEnviron.exe`. Save and set it as default.

![Example model form with the model ID, base URL and credential field marked](assets/web-model-setup.png)

![Example map form with the executable field and Save button marked](assets/web-map-setup.png)

**Check:** the defaults now point to the saved profiles. Saving a map writes a file; it does not start the scene. See [file locations and the meaning of the IDs](config-map.md).

### 4 · Send a flight instruction {#first-flight-4}

Back in the activated terminal:

{{sample:flight}}

Wait until the scene is ready. Enter **“Take off, rise about one metre and hover.”** Note the session and run IDs. Compare the action receipt with the following observation to check what actually happened; a connection test alone did not test flight capability.

`/quit` releases terminal control. To inspect status and then close the managed scene:

{{sample:status}}

If the model test fails, recheck the provider ID, URL and protocol. If the scene never becomes ready, check the saved executable and the selected default map. [What gets saved?](config-map.md)

## Web workbench {#workbench}


Use the browser to save profiles, enable modules and inspect receipts. CLI and Web share a local Operator API.

### Configure the model and the map {#workbench-1}

In Settings → Models enter the provider model ID, base URL, protocol and key. Save, test, and set this profile as default. A text reply verifies connectivity.

![Model form](assets/web-model-setup.png)

In Settings → Environment, open **Manage maps** and choose the CityEnviron template. Enter a local ID and the extracted scene executable, then save and select the default map. Saving the profile does not start Unreal. **Starting pose → Simulator default spawn** uses the scene's own starting point; choose **Custom starting pose** only when you need an explicit position and orientation. If the default spawn is in collision, configure a clear custom starting pose before connecting again.

![Map form](assets/web-map-setup.png)

### Verify a change {#workbench-2}

In Module configuration change the switch, validate, then save a new version. A new task uses it. Reload Web and [read the same state in CLI](manifest.md#toggle-plugin). For an existing task, compare its actual call and receipt in [the run inspector](history.md#inspect-run).

### Manage saved profiles and storage {#workbench-3}

Model cards show the provider and current default. Open a card to inspect its connection details, edit it or test the connection. Map management keeps edit, copy, export and deletion together. Module configuration has its own Settings entry; the former Advanced settings address redirects there.

**Settings → Data and storage** shows the workbench root, run and configuration locations, directory sizes and free disk space. Copy the root path to locate the files. The page refreshes about every 10 seconds; directory scans are cached for up to one minute. See [deletion and ownership](history.md#storage) before removing a saved object.
