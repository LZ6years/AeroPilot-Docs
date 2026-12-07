# AeroPilot website and documentation

This repository publishes the research homepage, nine flight replays, paper figures and bilingual documentation for AeroPilot.

[Research homepage](https://lz6years.github.io/AeroPilot-Docs/) · [Full demonstrations](https://lz6years.github.io/AeroPilot-Docs/#demos) · [English Docs](https://lz6years.github.io/AeroPilot-Docs/docs/en/) · [中文文档](https://lz6years.github.io/AeroPilot-Docs/docs/zh/) · [Application source](https://github.com/LZ6years/AeroPilot)

The application source repository requires a GitHub account with repository access. Its README covers installation and first flight. Detailed guides and the website are maintained here.

## Flight demonstrations

Each GIF shows 20-second highlights. Click to watch the complete silent video.

### UAV-Flow · Clarify, then approach

[![UAV-Flow highlights](website/media/demos/uav-flow.gif)](https://lz6years.github.io/AeroPilot-Docs/?demo=uav-flow#demos)

AeroPilot asks for clarification, follows your choice, and approaches the intended umbrella. [Watch full video · 34.5 s](https://lz6years.github.io/AeroPilot-Docs/?demo=uav-flow#demos)

### AerialVLN-S · Follow a multi-landmark route

[![AerialVLN-S highlights](website/media/demos/aerial-vln-s.gif)](https://lz6years.github.io/AeroPilot-Docs/?demo=aerial-vln-s#demos)

AeroPilot follows a multi-landmark route, adjusts its viewpoint near cables, and reaches the blue gate. [Watch full video · 50.3 s](https://lz6years.github.io/AeroPilot-Docs/?demo=aerial-vln-s#demos)

### TravelUAV · Find the blue motorcycle

[![TravelUAV highlights](website/media/demos/traveluav.gif)](https://lz6years.github.io/AeroPilot-Docs/?demo=traveluav#demos)

AeroPilot searches the city from a target description and confirms the blue motorcycle. [Watch full video · 112.2 s](https://lz6years.github.io/AeroPilot-Docs/?demo=traveluav#demos)

Scene footage is an HD replay of recorded trajectories. Phone traces come from the recorded runs.

## Build and preview

Use a Python 3.10+ environment, then run from this repository root.

```powershell
python -m pip install -r requirements-docs.txt
python tools/deployment/build_pages.py
python -m unittest discover -s tests -v
python -m http.server 8080 --bind 127.0.0.1 --directory site
```

Open `http://127.0.0.1:8080/` for the research homepage, `/docs/en/` for English and `/docs/zh/` for Chinese. The build uses the files in this repository.

## Where to edit

| Content | Source |
|---|---|
| Research homepage, replay index, result tables and media | `website/` |
| English and Chinese chapters, figures and downloadable examples | `docs/en/` and `docs/zh/` |
| Additional shared images and earlier documentation | `docs/assets/` and the remaining `docs/` folders |
| Navigation and site URLs | `mkdocs.yml` and `mkdocs-zh.yml` |
| Theme, shared examples and compatibility anchors | `site-theme/` |
| Full-site assembly and earlier URL redirects | `tools/deployment/` |

The build places the homepage at the site root and the guides under `docs/en/` and `docs/zh/`. Preserve chapter anchors when editing so links from the application README continue to work.

## Publish

In repository Settings → Pages, select **GitHub Actions** as the build source. Pull requests build and validate the site. Pushes to `main` and manual workflow runs on `main` publish it through `.github/workflows/docs.yml`.

When an application interface changes, update its guide and exported OpenAPI snapshot here. The current workbench guidance and API snapshots target application commit `d3e0e59c7bd81345adb4649980f68f0dffe2eadf`. Paper reproduction remains tied to the separately documented `paper-test` commit.

## 中文维护说明

在 `website/` 修改研究主页，在 `docs/zh/` 和 `docs/en/` 修改中英文详细文档。用上面的命令构建并检查，推送到 `main` 后由 Actions 发布。

应用代码、插件、评测、CLI 和 Web 工作台在 AeroPilot 仓库维护。文档中的安装命令进入应用仓库执行。接口变更时同步修改对应章节和 OpenAPI 快照，并注明适用代码版本。
