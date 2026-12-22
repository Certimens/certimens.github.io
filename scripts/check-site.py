#!/usr/bin/env python3
"""Structural checks of the static site, standard library only, no network.

Usage:
    python3 scripts/check-site.py [ROOT] [--published]

ROOT is the directory to check: the repository by default, or the directory
that scripts/stage-site.sh builds. Exit code: 0 when everything holds, 1 when
at least one error is printed, 2 on a usage error.

There is no build step here: every page is a hand-written file, duplicated in
two languages. This script holds what the W3C validator and lychee do not see:

  - links     internal links, anchors, images, CSS url() and Open Graph images
              point at a file of ROOT; `/plugins/…` is skipped, it is published
              by another repository;
  - pages     tags are balanced, ids are unique and the ones ARIA refers to
              exist, one <h1>, one <main>, no skipped heading level, images
              have an alt and dimensions, form controls have a label;
  - search    title and description are present and unique, canonical and og:url
              are the page itself, sitemap.xml lists exactly the pages;
  - languages every French page has its English twin and the reverse, their
              hreflang sets are identical, and each link that switches language
              (navigation bar and footer) leads to the twin, not to the home;
  - JSON-LD   it parses, and a FAQPage carries word for word the FAQ that the
              page shows, white space and screen-reader-only text aside;
  - policy    every page carries the same Content-Security-Policy and nothing
              it would refuse (inline script, inline style, event attribute),
              and the vendored ALTCHA widget is the pinned one, whose style
              sheet the policy names by its hash.

A copyright year that is not the current one is printed as a warning: it does
not fail the run.

--published is for the staged copy: it also refuses any file that is not part
of the site (README, docs/, scripts/, dotfiles…) and any HTML comment left in a
page — the staging script strips them. A page forgotten by the
staging script is caught by the sitemap and link checks.
"""

import argparse
import base64
import datetime
import hashlib
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlparse

HOST = "certimens.fr"
ORIGIN = f"https://{HOST}"
# Served under the same domain by Certimens/plugins, listed in our sitemap.
EXTERNAL_PAGES = {"/plugins/", "/plugins/en/"}
# Bilingual, served for any missing URL: no twin, no canonical, not indexed.
NOT_FOUND = "404.html"
# Versioned here, never published.
NOT_SITE_DIRS = {"docs", "scripts", "node_modules"}

ROOT_FILES = {"index.html", NOT_FOUND, "CNAME", "robots.txt", "sitemap.xml", "favicon.ico"}
ASSET_SUFFIXES = {".css", ".js", ".woff2", ".png", ".jpg", ".svg", ".webp", ".ico"}
# The font and widget licences must travel with the files they cover.
ASSET_NAMES = {"LICENSE.txt"}

# The proof-of-work widget, vendored as one file. It must be the build the
# application ships (engine/ui): a newer server sends challenges an older widget
# cannot solve. Replacing the file means updating the three values together —
# the last one is printed by this script when it does not match.
ALTCHA = "assets/vendor/altcha/altcha.min.js"
ALTCHA_VERSION = "3.9.0"
ALTCHA_SHA256 = "7aafa044426e37fb7d57d59336e0d80d490b31eaa3c18263cf5a85cafedecd95"
# The widget adds its style sheet to the page as a <style> element. The policy
# allows that one sheet, by the hash of its text, and no other inline style.
ALTCHA_STYLE = "sha256-fQT4kmMc0DsB3qda5YdwGhi+ce8TsBG8ZhtdNP/z5yw="
ALTCHA_STYLE_CALL = "document.head.appendChild(n)}}('"

# GitHub Pages sends no header of ours: the policy is a <meta> in every page.
# What each directive is for is in the README (« Politique de sécurité de contenu »).
CSP = (
    "default-src 'self'; script-src 'self'; "
    f"style-src 'self' '{ALTCHA_STYLE}'; style-src-attr 'unsafe-inline'; "
    "img-src 'self' data:; font-src 'self'; "
    "connect-src 'self' https://monespace.certimens.fr; "
    "worker-src 'self' blob:; child-src 'self' blob:; "
    "form-action 'self' mailto:; base-uri 'self'; object-src 'none'"
)
CSP_META = re.compile(r'<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]*)"\s*/>')
INLINE = (
    (re.compile(r'<script\b(?![^>]*\bsrc=)(?![^>]*type="application/ld\+json")[^>]*>'), "inline script"),
    (re.compile(r"<style\b"), "inline <style>"),
    (re.compile(r'\sstyle="'), "inline style attribute"),
    (re.compile(r'<[^>]*\son[a-z]+="'), "inline event handler"),
)
COPYRIGHT = re.compile(r"©\s*(\d{4})")

VOID = set("area base br col embed hr img input link meta source track wbr".split())
BLOCKS = set("p li ul ol div br h3 h4".split())
REQUIRED_META = (
    "description", "og:title", "og:description", "og:image", "og:url", "og:locale",
    "twitter:card",
)


def squash(text):
    """Collapse white space, no-break spaces included."""
    return " ".join(text.split())


class Text(HTMLParser):
    """Readable text of an HTML fragment (the answers stored in JSON-LD)."""

    def __init__(self, fragment):
        super().__init__(convert_charrefs=True)
        self.parts = []
        self.feed(fragment)
        self.close()

    def handle_starttag(self, tag, attrs):
        if tag in BLOCKS:
            self.parts.append(" ")

    handle_endtag = lambda self, tag: self.handle_starttag(tag, ())

    def handle_data(self, data):
        self.parts.append(data)

    def __str__(self):
        return squash("".join(self.parts))


class Page(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.stack = []  # (tag, line, classes)
        self.errors = []
        self.lang = None
        self.title = ""
        self.ids = []
        self.refs = []  # (line, url)
        self.id_refs = []  # (line, attribute, ids)
        self.headings = []
        self.images = []
        self.controls = []
        self.labels = set()
        self.blank = []
        self.mains = 0
        self.meta = {}
        self.links = []
        self.switches = []  # links to the other language: (line, href)
        self.bar_switches = 0
        self.jsonld = []
        self.faq = []  # [question, answer], as displayed
        self.feed(source)
        self.close()
        self.errors += [f"l{line} <{tag}> never closed" for tag, line, _ in self.stack]

    def inside(self, tag, cls=None):
        return any(t == tag and (cls is None or cls in c) for t, _, c in self.stack)

    def handle_startendtag(self, tag, attrs):
        self.element(tag, dict(attrs))

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.element(tag, attrs)
        if tag not in VOID:
            self.stack.append((tag, self.getpos()[0], (attrs.get("class") or "").split()))

    def element(self, tag, a):
        line = self.getpos()[0]
        if "id" in a:
            self.ids.append(a["id"])
        self.refs += [(line, a[k]) for k in ("href", "src", "action") if a.get(k)]
        self.refs += [(line, s.split()[0]) for s in (a.get("srcset") or "").split(",") if s.strip()]
        for k in ("aria-controls", "aria-labelledby", "aria-describedby", "for"):
            if a.get(k):
                self.id_refs.append((line, k, a[k].split()))
        if a.get("target") == "_blank":
            self.blank.append((line, a.get("rel") or ""))

        if tag == "html":
            self.lang = a.get("lang")
        elif tag == "main":
            self.mains += 1
        elif tag == "img":
            self.images.append((line, a))
        elif tag == "meta":
            self.meta[a.get("name") or a.get("property") or a.get("http-equiv")] = a.get("content")
        elif tag == "link":
            self.links.append(a)
        elif tag == "label":
            self.labels.add(a.get("for"))
        elif tag in ("input", "select", "textarea") and a.get("type") != "hidden":
            self.controls.append((line, a))
        elif tag == "a" and a.get("hreflang") and urlparse(a.get("href") or "").netloc == "":
            self.switches.append((line, a.get("href") or ""))
            self.bar_switches += "site-lang" in (a.get("class") or "").split()
        elif tag == "script" and a.get("type") == "application/ld+json":
            self.jsonld.append("")
        elif tag == "details" and self.inside("div", "faq"):
            self.faq.append(["", ""])
        elif re.fullmatch("h[1-6]", tag):
            self.headings.append((line, int(tag[1])))
        self.faq_text(" " if tag in BLOCKS else "")

    def handle_endtag(self, tag):
        if tag in VOID:
            return
        self.faq_text(" " if tag in BLOCKS else "")
        if not self.stack or self.stack[-1][0] != tag:
            opened = f"<{self.stack[-1][0]}> of l{self.stack[-1][1]}" if self.stack else "nothing"
            self.errors.append(f"l{self.getpos()[0]} </{tag}> closes {opened}")
        if self.inside(tag):
            while self.stack.pop()[0] != tag:
                pass

    def handle_data(self, data):
        current = self.stack[-1][0] if self.stack else ""
        if current == "script":
            # Only JSON-LD scripts carry text: the others are external files.
            if self.jsonld:
                self.jsonld[-1] += data
        elif current == "title" and not self.inside("svg"):
            self.title += data
        else:
            self.faq_text(data)

    def faq_text(self, data):
        # « (new window) » is said to screen readers about the link: it is not
        # part of the answer.
        if self.inside("span", "sr-only"):
            return
        if self.faq and self.inside("details") and self.inside("div", "faq"):
            self.faq[-1][0 if self.inside("summary") else 1] += data


class Checker:
    def __init__(self, root):
        self.root = root
        self.errors = []
        self.warnings = []
        self.refs = 0
        self.pages = {}
        self.sources = {}
        for path in sorted(root.rglob("*.html")):
            rel = path.relative_to(root)
            if rel.parts[0] in NOT_SITE_DIRS or any(p.startswith(".") for p in rel.parts):
                continue
            self.sources[rel.as_posix()] = path.read_text(encoding="utf-8")
            self.pages[rel.as_posix()] = Page(self.sources[rel.as_posix()])

    def error(self, where, message):
        self.errors.append(f"{where}: {message}")

    def warn(self, where, message):
        self.warnings.append(f"warning: {where}: {message}")

    @staticmethod
    def url(name):
        return "/" + name.removesuffix("index.html")

    @staticmethod
    def file(path):
        """The file GitHub Pages serves for a URL path."""
        path = path.lstrip("/")
        return path + "index.html" if path == "" or path.endswith("/") else path

    def run(self, published):
        if not self.pages:
            self.error(self.root, "no page found")
            return
        for name, page in self.pages.items():
            self.check_structure(name, page)
            self.check_faq(name, page)
            self.check_policy(name, self.sources[name], published)
            for line, ref in page.refs:
                self.check_ref(name, line, ref)
            if page.meta.get("og:image"):
                self.check_ref(name, 0, page.meta["og:image"])
            if name != NOT_FOUND:
                self.check_search(name, page)
                self.check_twin(name, page)
        self.check_unique()
        self.check_sitemap()
        self.check_css()
        self.check_widget()
        if published:
            self.check_published()

    def check_ref(self, where, line, ref):
        self.refs += 1
        url = urlparse(ref)
        if url.scheme in ("mailto", "tel", "data") or url.netloc not in ("", HOST):
            return
        path = unquote(url.path) or self.url(where)
        if (path + "/").startswith("/plugins/"):
            return
        if not path.startswith("/"):
            self.error(where, f"l{line} relative link {ref}")
            return
        target = self.file(path)
        if not (self.root / target).is_file():
            self.error(where, f"l{line} missing target {ref}")
        elif url.fragment and target in self.pages:
            if unquote(url.fragment) not in self.pages[target].ids:
                self.error(where, f"l{line} missing anchor {ref}")

    def check_structure(self, name, page):
        for message in page.errors:
            self.error(name, message)
        for i in sorted({i for i in page.ids if page.ids.count(i) > 1}):
            self.error(name, f"duplicate id {i}")
        for line, attribute, ids in page.id_refs:
            for i in ids:
                if i not in page.ids:
                    self.error(name, f"l{line} {attribute} names a missing id {i}")
        levels = [level for _, level in page.headings]
        if levels.count(1) != 1:
            self.error(name, f"{levels.count(1)} <h1>, expected one")
        for (line, level), previous in zip(page.headings, [0] + levels):
            if level > previous + 1:
                self.error(name, f"l{line} heading jumps from h{previous} to h{level}")
        if page.mains != 1:
            self.error(name, f"{page.mains} <main>, expected one")
        for line, a in page.images:
            for k in ("alt", "width", "height"):
                if k not in a:
                    self.error(name, f"l{line} image without {k}")
        for line, rel in page.blank:
            if "noopener" not in rel.split():
                self.error(name, f"l{line} target=_blank without rel=noopener")
        for line, a in page.controls:
            if a.get("id") not in page.labels:
                self.error(name, f"l{line} control without a label: {a.get('name')}")

    def check_search(self, name, page):
        own = ORIGIN + self.url(name)
        if not page.title.strip():
            self.error(name, "no title")
        for k in REQUIRED_META:
            if not page.meta.get(k):
                self.error(name, f"no {k}")
        canonical = [a.get("href") for a in page.links if a.get("rel") == "canonical"]
        if canonical != [own]:
            self.error(name, f"canonical is {canonical}, expected {own}")
        if page.meta.get("og:url") != own:
            self.error(name, f"og:url is {page.meta.get('og:url')}, expected {own}")

    @staticmethod
    def alternates(page):
        return {
            a["hreflang"]: a.get("href")
            for a in page.links
            if a.get("rel") == "alternate" and a.get("hreflang")
        }

    def check_twin(self, name, page):
        lang = "en" if name.startswith("en/") else "fr"
        other = "fr" if lang == "en" else "en"
        if page.lang != lang:
            self.error(name, f"<html lang> is {page.lang}, expected {lang}")
        alternates = self.alternates(page)
        if set(alternates) != {"fr", "en", "x-default"}:
            self.error(name, f"hreflang set is {sorted(alternates)}")
            return
        if alternates[lang] != ORIGIN + self.url(name):
            self.error(name, f"hreflang {lang} is not the page itself")
        if alternates["x-default"] != alternates["fr"]:
            self.error(name, "hreflang x-default is not the French page")

        twin = self.file(urlparse(alternates[other]).path)
        if twin not in self.pages or twin.startswith("en/") != (other == "en"):
            self.error(name, f"no {other} twin at {alternates[other]}")
            return
        if self.alternates(self.pages[twin]) != alternates:
            self.error(name, f"hreflang not returned by {twin}")
        if page.bar_switches != 1:
            self.error(name, f"{page.bar_switches} language links in the bar, expected one")
        for line, href in page.switches:
            if href != self.url(twin):
                self.error(name, f"l{line} language link to {href}, twin is {self.url(twin)}")

    def check_faq(self, name, page):
        questions = []
        typed = False
        for block in page.jsonld:
            try:
                data = json.loads(block)
            except ValueError as err:
                self.error(name, f"JSON-LD does not parse: {err}")
                continue
            nodes = data if isinstance(data, list) else data.get("@graph", [data])
            for node in nodes:
                types = node.get("@type")
                if "FAQPage" in (types if isinstance(types, list) else [types]):
                    typed = True
                    questions += node.get("mainEntity", [])
        shown = [(squash(q), squash(a)) for q, a in page.faq]
        declared = [
            (str(Text(q.get("name", ""))), str(Text(q.get("acceptedAnswer", {}).get("text", ""))))
            for q in questions
        ]
        if typed != bool(shown):
            self.error(name, "a visible FAQ and a JSON-LD FAQPage must come together")
        elif len(shown) != len(declared):
            self.error(name, f"FAQ shows {len(shown)} questions, JSON-LD has {len(declared)}")
        else:
            for n, (seen, said) in enumerate(zip(shown, declared), 1):
                for part, x, y in zip(("question", "answer"), seen, said):
                    if x != y:
                        at = next((i for i, (c, d) in enumerate(zip(x, y)) if c != d),
                                  min(len(x), len(y)))
                        start = max(0, at - 20)
                        self.error(name, f"FAQ {part} {n} differs from JSON-LD: "
                                         f"“{x[start:at + 30]}” / “{y[start:at + 30]}”")

    def check_unique(self):
        for label, value in (
            ("title", lambda p: squash(p.title)),
            ("description", lambda p: p.meta.get("description")),
        ):
            seen = {}
            for name, page in self.pages.items():
                v = value(page)
                if v and v in seen:
                    self.error(name, f"same {label} as {seen[v]}")
                seen.setdefault(v, name)

    def check_sitemap(self):
        path = self.root / "sitemap.xml"
        if not path.is_file():
            self.error("sitemap.xml", "missing")
            return
        listed = set(re.findall(r"<loc>\s*(.*?)\s*</loc>", path.read_text(encoding="utf-8")))
        pages = {self.url(n) for n in self.pages if n != NOT_FOUND} | EXTERNAL_PAGES
        expected = {ORIGIN + p for p in pages}
        for url in sorted(expected - listed):
            self.error("sitemap.xml", f"does not list {url}")
        for url in sorted(listed - expected):
            self.error("sitemap.xml", f"lists {url}, which is no page")

    def check_css(self):
        for path in sorted((self.root / "assets").rglob("*.css")):
            name = path.relative_to(self.root).as_posix()
            css = re.sub(r"/\*.*?\*/", "", path.read_text(encoding="utf-8"), flags=re.S)
            for ref in re.findall(r"url\(\s*[\"']?([^\"')]+)", css):
                if not ref.startswith("#"):
                    # Relative here, unlike in the pages: resolved from the sheet.
                    self.check_ref(name, 0, urljoin("/" + name, ref))

    def check_policy(self, name, text, published):
        """The page declares the policy, and holds nothing the policy refuses."""
        found = CSP_META.findall(text)
        if found != [CSP]:
            self.error(name, "Content-Security-Policy meta is missing, repeated or not the expected one")
        elif text.index("Content-Security-Policy") > min(
            (text.find(tag) for tag in ("<link", "<script") if tag in text), default=len(text)
        ):
            self.error(name, "Content-Security-Policy meta comes after a resource it should govern")
        for pattern, what in INLINE:
            for match in pattern.finditer(text):
                self.error(name, f"l{text.count(chr(10), 0, match.start()) + 1} {what}")
        if published and "<!--" in text:
            self.error(name, "an HTML comment was left in the published page")
        year = datetime.date.today().year
        for match in COPYRIGHT.finditer(text):
            if int(match.group(1)) != year:
                self.warn(name, f"copyright year {match.group(1)} is not {year}")

    def check_widget(self):
        """The vendored widget is the pinned build, and the policy names its style sheet."""
        path = self.root / ALTCHA
        if not path.is_file():
            self.error(ALTCHA, "missing")
            return
        raw = path.read_bytes()
        if hashlib.sha256(raw).hexdigest() != ALTCHA_SHA256:
            self.error(ALTCHA, "is not the pinned build: update ALTCHA_VERSION, ALTCHA_SHA256 and ALTCHA_STYLE together")
        text = raw.decode("utf-8")
        if f'"{ALTCHA_VERSION}"' not in text:
            self.error(ALTCHA, f"does not say it is version {ALTCHA_VERSION}")
        # The sheet is a single-quoted JavaScript string, the argument of the
        # function that appends the <style>. Its hash is what a browser compares.
        start = text.find(ALTCHA_STYLE_CALL)
        if start < 0:
            self.error(ALTCHA, "the style sheet it injects was not found: the policy cannot be checked")
            return
        escapes = {"n": "\n", "t": "\t", "r": "\r", "\\": "\\", "'": "'", '"': '"'}
        sheet, at = [], start + len(ALTCHA_STYLE_CALL)
        while text[at] != "'":
            if text[at] == "\\":
                if text[at + 1] not in escapes:
                    self.error(ALTCHA, f"unknown escape \\{text[at + 1]} in its style sheet")
                    return
                sheet.append(escapes[text[at + 1]])
                at += 2
            else:
                sheet.append(text[at])
                at += 1
        digest = hashlib.sha256("".join(sheet).encode("utf-8")).digest()
        style = "sha256-" + base64.b64encode(digest).decode("ascii")
        if style != ALTCHA_STYLE:
            self.error(ALTCHA, f"its style sheet hashes to {style}, the policy allows {ALTCHA_STYLE}")

    def check_published(self):
        for path in sorted(self.root.rglob("*")):
            if path.is_dir():
                continue
            rel = path.relative_to(self.root)
            if any(p.startswith(".") for p in rel.parts):
                ok = False
            elif len(rel.parts) == 1:
                ok = rel.name in ROOT_FILES
            elif rel.parts[0] == "assets":
                ok = rel.suffix in ASSET_SUFFIXES or rel.name in ASSET_NAMES
            else:
                ok = rel.name == "index.html" and rel.parts[0] not in NOT_SITE_DIRS
            if not ok:
                self.error(rel.as_posix(), "is not part of the site")
        for name in sorted(ROOT_FILES):
            if not (self.root / name).is_file():
                self.error(name, "missing from the published site")


def main():
    parser = argparse.ArgumentParser(description="Structural checks of the static site.")
    parser.add_argument("root", nargs="?", type=Path, default=Path(__file__).parent.parent)
    parser.add_argument("--published", action="store_true", help="also refuse non-site files")
    args = parser.parse_args()
    if not args.root.is_dir():
        parser.error(f"{args.root} is not a directory")

    checker = Checker(args.root.resolve())
    checker.run(args.published)
    for message in checker.warnings + checker.errors:
        print(message)
    print(
        f"{len(checker.pages)} pages, {checker.refs} references, "
        f"{len(checker.errors)} errors, {len(checker.warnings)} warnings"
    )
    return 1 if checker.errors else 0


if __name__ == "__main__":
    sys.exit(main())
