# AeroPilot website and documentation

This repository publishes the research homepage, nine flight replays, paper figures and bilingual documentation for AeroPilot.

[Research homepage](https://lz6years.github.io/AeroPilot-Docs/) · [English Docs](https://lz6years.github.io/AeroPilot-Docs/docs/en/) · [中文文档](https://lz6years.github.io/AeroPilot-Docs/docs/zh/) · [Application source](https://github.com/LZ6years/AeroPilot)

The application source repository requires a GitHub account with repository access. Its README covers installation and first flight. Detailed guides and the website are maintained here.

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

When an application interface changes, update its guide and exported OpenAPI snapshot here. The current runtime guides were migrated from application commit `7422a7979296e2dbf60ac6080cc4daf59a278e97`. Paper reproduction remains tied to the separately documented `paper-test` commit.

## 中文维护说明

在 `website/` 修改研究主页，在 `docs/zh/` 和 `docs/en/` 修改中英文详细文档。用上面的命令构建并检查，推送到 `main` 后由 Actions 发布。

应用代码、插件、评测、CLI 和 Web 工作台在 AeroPilot 仓库维护。文档中的安装命令进入应用仓库执行。接口变更时同步修改对应章节和 OpenAPI 快照，并注明适用代码版本。
