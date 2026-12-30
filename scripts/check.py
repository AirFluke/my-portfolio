"""Pre-deploy checks: local files exist, anchors resolve, ids are unique."""
import sys
from html.parser import HTMLParser
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "site"


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.refs, self.errors = [], [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.append(a["id"])
        self.refs += [a[k] for k in ("href", "src") if a.get(k)]
        if tag == "img" and "alt" not in a:
            self.errors.append(f"image without alt text: {a.get('src')}")


pages = {}
for path in sorted(SITE.glob("*.html")):
    pages[path.name] = Page()
    pages[path.name].feed(path.read_text(encoding="utf-8"))

errors = []
for name, page in pages.items():
    found = list(page.errors)
    found += [f"duplicate id: {i}" for i in sorted({i for i in page.ids if page.ids.count(i) > 1})]
    for ref in page.refs:
        if ref.startswith("http://"):
            found.append(f"insecure link: {ref}")
        elif not ref.startswith(("https://", "mailto:")):
            file, _, anchor = ref.partition("#")
            file = file or name
            if not (SITE / file).is_file():
                found.append(f"missing file: {ref}")
            elif anchor and anchor not in pages[file].ids:
                found.append(f"broken anchor: {ref}")
    errors += [f"{name}: {e}" for e in found]

print("\n".join(errors) or f"OK: {len(pages)} pages, {sum(len(p.refs) for p in pages.values())} links")
sys.exit(bool(errors))
