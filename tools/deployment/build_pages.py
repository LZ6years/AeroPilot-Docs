"""Build the research homepage, both Docs languages and earlier URL redirects."""
import argparse
from pathlib import Path
import shutil
import subprocess
import sys

from legacy_docs_urls import write_redirects

ROOT = Path(__file__).resolve().parents[2]


def build(destination):
    destination = destination.resolve()
    for language, config in [('en', 'mkdocs.yml'), ('zh', 'mkdocs-zh.yml')]:
        subprocess.run([sys.executable, '-m', 'mkdocs', 'build', '--strict',
                        '-f', str(ROOT / config), '--site-dir', str(destination / 'docs' / language)],
                       cwd=ROOT, check=True)
    shutil.copytree(ROOT / 'website', destination, dirs_exist_ok=True)
    write_redirects(destination)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--site-dir', type=Path, default=ROOT / 'site')
    build(parser.parse_args().site_dir)
