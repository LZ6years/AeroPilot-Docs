"""Check the built public site, including assets and cross-language links.

Run after tools/deployment/build_pages.py. These checks read static output and
require no application checkout, model credentials or simulator connection.
"""

from html.parser import HTMLParser
from pathlib import Path
import unittest
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site"
SITE_PREFIX = "/AeroPilot-Docs"


class PageLinks(HTMLParser):
    """Collect local resource links without executing page scripts."""

    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attributes):
        attributes = dict(attributes)
        for key in ("href", "src", "poster"):
            if attributes.get(key):
                self.links.append(attributes[key])


class SiteBuildTests(unittest.TestCase):
    def test_homepage_languages_and_replays_exist(self):
        for relative in ("index.html", "docs/en/index.html", "docs/zh/index.html"):
            with self.subTest(page=relative):
                self.assertTrue((SITE / relative).is_file(), relative)
        videos = list((SITE / "media").glob("*.mp4"))
        self.assertEqual(len(videos), 9)

    def test_local_page_links_and_assets_resolve(self):
        missing = []
        for page in SITE.rglob("*.html"):
            parser = PageLinks()
            parser.feed(page.read_text(encoding="utf-8"))
            for link in parser.links:
                parsed = urlsplit(link)
                if parsed.scheme or parsed.netloc or not parsed.path:
                    continue
                relative = unquote(parsed.path)
                if relative.startswith("/"):
                    if relative == SITE_PREFIX or relative.startswith(SITE_PREFIX + "/"):
                        relative = relative[len(SITE_PREFIX):]
                    target = SITE / relative.lstrip("/")
                else:
                    target = page.parent / relative
                if not target.exists():
                    missing.append(f"{page.relative_to(SITE)} -> {link}")
        self.assertEqual(missing, [], "\n".join(missing))

    def test_complete_demonstrations_are_published(self):
        homepage = (SITE / "index.html").read_text(encoding="utf-8")
        self.assertIn('id="demos"', homepage)
        self.assertIn('id="demo-video" controls playsinline preload="none"', homepage)
        for demo in ("uav-flow", "aerial-vln-s", "traveluav"):
            with self.subTest(demo=demo):
                self.assertIn(f'data-demo="{demo}"', homepage)
                for suffix in (".gif", ".mp4", "-poster.jpg"):
                    asset = SITE / "media" / "demos" / (demo + suffix)
                    self.assertTrue(asset.is_file(), str(asset))
                    self.assertGreater(asset.stat().st_size, 0)

    def test_old_host_prefix_is_absent_from_published_pages(self):
        for page in SITE.rglob("*.html"):
            with self.subTest(page=page.relative_to(SITE)):
                self.assertNotIn(
                    "lz6years.github.io/AeroPilot/",
                    page.read_text(encoding="utf-8"),
                )

    def test_published_output_has_no_application_or_workspace(self):
        for name in ("src", "plugins", ".git", ".env", ".operator", "frontend"):
            with self.subTest(directory=name):
                self.assertFalse((SITE / name).exists())


if __name__ == "__main__":
    unittest.main()
