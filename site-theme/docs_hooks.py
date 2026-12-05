"""Expand shared examples and preserve bookmarks from earlier Docs editions."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).parent
SAMPLES = json.loads((ROOT / 'snippets.json').read_text(encoding='utf8'))


def on_page_markdown(markdown, **kwargs):
    def expand(match):
        language, body = SAMPLES[match.group(1)]
        return f'\n```{language}\n{body}\n```\n'
    return re.sub(r'\{\{sample:(\w+)\}\}', expand, markdown)


def on_post_build(config, **kwargs):
    destination = Path(config.site_dir)
    language = config.extra['language']
    anchors = json.loads((ROOT / f'anchors-{language}.json').read_text(encoding='utf8'))
    chapters = json.loads((ROOT / 'chapters.json').read_text(encoding='utf8'))
    for row in chapters:
        canonical, *aliases = row[0].split()
        for slug in aliases:
            target = '../' if canonical == 'index' else '../' + canonical + '/'
            page = destination / slug / 'index.html'
            page.parent.mkdir(parents=True, exist_ok=True)
            page.write_text(
                '<!doctype html><meta charset="utf-8"><title>AeroPilot Docs</title>'
                f'<a href="{target}#{slug}">Open chapter</a><script>'
                f'const anchors={json.dumps(anchors[slug])};'
                'const hash=decodeURIComponent(location.hash.slice(1));'
                f'location.replace({json.dumps(target)}+location.search+"#"+'
                f'(anchors[hash]||{json.dumps(slug)}));</script>', encoding='utf8')
    (destination / 'assets/legacy-anchors.json').write_text(json.dumps(anchors), encoding='utf8')
