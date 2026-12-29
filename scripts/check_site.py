"""Check the static site before publishing. Run with Python 3.9 or later."""
import json
import re
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://baeshao.github.io/tanglab-site/"
errors = []


def check(condition, detail):
    if not condition:
        errors.append(detail)


def check_link(source, href):
    url = urljoin(SITE + source, href)
    if url.startswith(SITE):
        local = urlsplit(url[len(SITE):]).path or "index.html"
        check((ROOT / local).is_file(), f"{source}: missing {href}")


class Page(HTMLParser):
    def __init__(self, name):
        super().__init__()
        self.name = name
        self.ids = set()
        self.canonical = None
        self.headings = []
        self.heading = None
        self.dois = []
        self.filters = set()
        self.topics = set()
        self.text = (ROOT / name).read_text(encoding="utf-8")
        self.feed(self.text)
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if "id" in attrs:
            check(attrs["id"] not in self.ids, f"{self.name}: duplicate ID {attrs['id']}")
            self.ids.add(attrs["id"])
        for key in ("href", "src", "data-gallery-source", "data-full-image", "data-fallback-src"):
            if key in attrs:
                check_link(self.name, attrs[key])
        if tag == "img":
            check("alt" in attrs, f"{self.name}: missing alt attribute")
        if attrs.get("rel") == "canonical":
            self.canonical = attrs["href"]
        if tag == "h3":
            self.heading = ""
        if attrs.get("href", "").startswith("https://doi.org/"):
            self.dois.append(attrs["href"])
        if "data-filter" in attrs:
            self.filters.add(attrs["data-filter"])
        self.topics.update(attrs.get("data-topic", "").split())

    def handle_data(self, data):
        if self.heading is not None:
            self.heading += data

    def handle_endtag(self, tag):
        if tag == "h3":
            self.headings.append(self.heading.strip())
            self.heading = None

    def metadata(self):
        script = re.search(r'<script type="application/ld\+json">(.*?)</script>', self.text, re.S)
        graph = json.loads(script[1])["@graph"]
        return next(item for item in graph if item["@id"].endswith("#webpage"))


urls = [node.text for node in ET.parse(ROOT / "sitemap.xml").findall(".//{*}loc")]
pages = {}
for name in ("index.html", "people.html", "research.html", "publications.html", "contact.html"):
    page = pages[name] = Page(name)
    expected = SITE if name == "index.html" else SITE + name
    check(page.canonical == page.metadata()["url"] == expected, f"{name}: URL mismatch")
check(sorted(urls) == sorted(p.canonical for p in pages.values()), "Sitemap mismatch")
Page("404.html")

pub = pages["publications.html"]
check(pub.filters == pub.topics | {"all"}, "Publication filters and topics differ")
listing = pub.metadata()["mainEntity"]
entries = listing["itemListElement"]
check(len(entries) == listing["numberOfItems"] == len(pub.headings), "Publication count mismatch")
check([e["item"]["name"] for e in entries] == pub.headings, "Publication title mismatch")
check([e["item"]["url"] for e in entries] == pub.dois, "Publication DOI mismatch")
check(len(set(pub.dois)) == len(pub.dois), "Duplicate DOI")
home = pages["index.html"]
check([dict(zip(pub.dois, pub.headings)).get(d) for d in home.dois] == home.headings,
      "Featured publications differ from the full list")

people = pages["people.html"]
names = []
for group in people.metadata()["mainEntity"]:
    check(len(group["itemListElement"]) == group["numberOfItems"], "People count mismatch")
    names.extend(e["item"]["name"] for e in group["itemListElement"])
check([h.split(",")[0] for h in people.headings] == names, "People list and metadata differ")

for css in (ROOT / "assets/css").glob("*.css"):
    for href in re.findall(r'url\(["\x27]?([^"\x27)]+)', css.read_text(encoding="utf-8")):
        check_link(css.relative_to(ROOT).as_posix(), href)
for photo in json.loads((ROOT / "assets/images/group-photos/gallery.json").read_text(encoding="utf-8")):
    for key in ("src", "thumb"):
        check_link("people.html", photo[key])
if errors:
    raise SystemExit("\n".join(errors))
print(f"Site checks passed for {len(pages)} pages, 404, {len(names)} people and {len(entries)} papers.")
