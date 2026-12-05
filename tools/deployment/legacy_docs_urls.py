"""Redirect previous documentation URLs to their new location under docs/."""

import os
import json
import sys
from html import escape
from pathlib import Path


def redirect(page: Path, target: Path, fragment: str = '', aliases=None) -> None:
    url = os.path.relpath(target, page.parent).replace(os.sep, '/').removesuffix('index.html')
    page.parent.mkdir(parents=True, exist_ok=True)
    page.write_text(
        '<!doctype html><meta charset="utf-8"><title>AeroPilot Docs</title>'
        f'<a href="{escape(url + fragment, quote=True)}">Open documentation</a>'
        '<script>const target=new URL(document.querySelector("a").href);'
        f'const aliases={json.dumps(aliases or {})};'
        'if(location.hash)target.hash=aliases[decodeURIComponent(location.hash.slice(1))]||location.hash;'
        'target.search=location.search;location.replace(target.href);</script>', encoding='utf8')


def write_redirects(site: Path) -> None:
    for page in (site / "docs").rglob("*.html"):
        relative = page.relative_to(site / "docs")
        if relative.as_posix() in {"index.html", "404.html"}:
            continue
        legacy = site / relative
        redirect(legacy, page)
    redirect(site / 'docs/index.html', site / 'docs/en/index.html')
    previous = {
        'getting-started/windows-cli': ('first-flight', ''),
        'getting-started/web-workbench': ('first-flight', '#workbench'),
        'concepts/architecture': ('', ''),
        'tutorials/build-a-route-plugin': ('skills', '#new-skill'),
        'tutorials/write-a-safety-policy': ('policies', '#replace-policy'),
        'how-to/configure-modules': ('manifest', '#toggle-plugin'),
        'how-to/inspect-a-flight': ('history', '#inspect-run'),
        'reference/cli': ('config-map', '#cli'),
        'reference/configuration': ('config-map', ''),
        'reference/plugin-manifest': ('manifest', ''),
        'reference/policy-interfaces': ('policies', ''),
        'reference/env-client': ('interfaces', '#api-signatures'),
        'reproduction': ('reproduction', ''),
        **{f'reproduction/{name}': (f'reproduction/{name}', '')
           for name in ('environment', 'aerialvln', 'traveluav', 'uav-flow', 'results')},
    }
    for old, (chapter, fragment) in previous.items():
        target = site / 'docs/zh' / chapter / 'index.html'
        aliases = {'add-model': 'first-flight-3', 'create-map': 'first-flight-3',
                   'continue-flight': 'workbench'} if old.endswith('web-workbench') else {}
        redirect(site / 'docs' / old / 'index.html', target, fragment, aliases)
        redirect(site / old / 'index.html', target, fragment, aliases)


if __name__ == "__main__":
    write_redirects(Path(sys.argv[1]))
