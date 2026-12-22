#!/usr/bin/env bash
# Copies what certimens.fr serves, and nothing else, into an empty directory.
#
#   scripts/stage-site.sh DESTINATION
#
# The deploy workflow uploads that directory instead of the repository, so that
# README.md, docs/, scripts/ and the licence stay out of the public domain.
# The list is explicit on purpose: a new file is private until it is named
# here. Forgetting a page fails `check-site.py --published`, not the visitor.
#
# The HTML comments of the pages are notes to whoever edits them — why a field
# is there, what is still to be filled in, which file of the application a
# behaviour comes from. They are removed from the copy: the visitor is sent the
# page, not its margin. `check-site.py --published` refuses a comment left.
set -euo pipefail

SITE=(
  index.html
  404.html
  CNAME
  robots.txt
  sitemap.xml
  favicon.ico
  assets
  accessibilite
  contact
  dsi-dpo
  enseignants
  etudiants
  exemple-de-certificat
  mentions-legales
  methode-et-limites
  politique-de-confidentialite
  plan-du-site
  programme-pilote
  quel-outil
  en
)

dest=${1:?usage: scripts/stage-site.sh DESTINATION}
mkdir -p "$dest"
if [ -n "$(ls -A "$dest")" ]; then
  echo "$dest is not empty" >&2
  exit 1
fi
dest=$(cd "$dest" && pwd)

cd "$(dirname "$0")/.."
cp -R -- "${SITE[@]}" "$dest/"

# Comments out, and the lines they leave empty with them. No page holds a
# comment inside a script or a conditional comment: the pattern is the plain one.
python3 - "$dest" <<'PY'
import pathlib
import re
import sys

alone = re.compile(r"^[ \t]*<!--.*?-->[ \t]*\n", re.S | re.M)  # a comment on lines of its own
inline = re.compile(r"<!--.*?-->", re.S)
for page in pathlib.Path(sys.argv[1]).rglob("*.html"):
    text = page.read_text(encoding="utf-8")
    page.write_text(inline.sub("", alone.sub("", text)), encoding="utf-8")
PY
