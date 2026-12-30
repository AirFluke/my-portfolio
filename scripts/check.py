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


page = Page()
page.feed((SITE / "index.html").read_text(encoding="utf-8"))
errors = page.errors
errors += [f"duplicate id: {i}" for i in sorted({i for i in page.ids if page.ids.count(i) > 1})]
for ref in page.refs:
    if ref.startswith("#"):
        if ref[1:] not in page.ids:
            errors.append(f"broken anchor: {ref}")
    elif ref.startswith("http://"):
        errors.append(f"insecure link: {ref}")
    elif not ref.startswith(("https://", "mailto:")) and not (SITE / ref).is_file():
        errors.append(f"missing file: {ref}")

print("\n".join(errors) or f"OK: {len(page.refs)} links, {len(page.ids)} ids")
sys.exit(bool(errors))
