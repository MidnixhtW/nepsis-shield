#!/usr/bin/env python3
"""Builds the app's OCA saints data from saved oca.org pages.

Run:  python3 -I scripts/oca/build-saints.py <raw dir> <fixed.json> <output dir>
      (the output dir is normally public/saints/oca)

The raw pages are read as data only: they are parsed with html.parser and nothing in them is run.

Writes, in the output dir:
  MM-DD.json   one per day of the year (366): {"date": "MM-DD", "saints": [Saint, ...]}
  index.json   [[id, title, "MM-DD"], ...] for search
and src/content/ocaSaintDays.json next to the app ({"MM-DD": [id, ...]}), so a saint's page knows which day file to
load without the index.

Saint:
  id, slug, title, date ("MM-DD")
  life: [paragraph, ...]; a paragraph is a list of runs; a run is a string, {"link": id, "text": ...} for a link to
        another saint with a page in the app, or {"text": ..., "em": true} / {"text": ..., "sup": true}
  hymns: [{"kind": "Troparion", "tone": "1", "note": "(Podoben: ...)", "lines": [...]}]  (tone and note when printed)
  lifePending: true when the life page has not been saved yet (title from the day list, hymns if any)

Every word is copied as published; images, figures, buttons, navigation and scripts are dropped.
"""

import html
import json
import os
import re
import sys
from html.parser import HTMLParser

YEAR = "2028"  # The download's year for the dated pages (a leap year, so February 29 is there).
WS = re.compile(r"[ \t\r\n\f\v]+")
SAINT_LINK = re.compile(r"^(?:https?://(?:www\.)?oca\.org)?/saints/(?:id/lives/(\d+)|lives/\d{4}/\d\d/\d\d/(\d+)-[^/?#]*)/?$")
VOID = {"br", "hr", "img", "input", "meta", "link", "source", "wbr"}
DROP = {"figure", "script", "style", "nav", "button", "form", "select", "noscript", "iframe", "svg", "aside"}


def norm_title(text):
    text = html.unescape(text).replace("\u00a0", " ")
    text = text.replace("\u2019", "'").replace("\u2018", "'").replace("\u201c", '"').replace("\u201d", '"')
    return WS.sub(" ", text).strip().lower()


def read(path):
    with open(path, encoding="utf-8", errors="replace") as handle:
        return handle.read()


class Runs:
    """Collects runs for one paragraph, merging neighbouring plain text and collapsing whitespace."""

    def __init__(self):
        self.runs = []

    def add(self, text, kind=None, link=None):
        if not text:
            return
        if kind is None and link is None:
            if self.runs and isinstance(self.runs[-1], str):
                self.runs[-1] += text
            else:
                self.runs.append(text)
        else:
            run = {"text": text}
            if link is not None:
                run = {"link": link, "text": text}
            if kind:
                run[kind] = True
            self.runs.append(run)

    def finish(self):
        out = []
        for run in self.runs:
            if isinstance(run, str):
                run = WS.sub(" ", run)
            else:
                run = dict(run, text=WS.sub(" ", run["text"]))
            out.append(run)
        # Trim the ends and the spaces around a line break.
        def text_of(r):
            return r if isinstance(r, str) else r["text"]

        def with_text(r, t):
            return t if isinstance(r, str) else dict(r, text=t)

        if out:
            out[0] = with_text(out[0], text_of(out[0]).lstrip())
            out[-1] = with_text(out[-1], text_of(out[-1]).rstrip())
        out = [with_text(r, re.sub(r" ?\n ?", "\n", text_of(r))) for r in out]
        out = [r for r in out if text_of(r)]
        return out if any(text_of(r).strip() for r in out) else []


class LifeParser(HTMLParser):
    """The life page: the h1, the commemoration date, and the paragraphs of the first <article>."""

    def __init__(self, known_ids):
        super().__init__(convert_charrefs=True)
        self.known = known_ids
        self.in_article = False
        self.done = False
        self.depth = 0
        self.drop = 0
        self.header = False
        self.h1 = None
        self.in_h1 = False
        self.time = None
        self.paragraphs = []
        self.current = Runs()
        self.styles = []  # stack of "em" / "sup"
        self.link = []  # stack of link ids (or None)
        self.unknown_links = 0

    def flush(self):
        runs = self.current.finish()
        if runs:
            self.paragraphs.append(runs)
        self.current = Runs()

    def handle_starttag(self, tag, attrs):
        if self.done:
            return
        attrs = dict(attrs)
        if not self.in_article:
            if tag == "article":
                self.in_article = True
                self.depth = 1
            return
        if tag == "article":
            self.depth += 1
        if self.drop:
            if tag in DROP:
                self.drop += 1
            return
        if tag in DROP:
            self.drop = 1
            return
        if tag == "header":
            self.header = True
            return
        if self.header:
            if tag == "h1":
                self.h1, self.in_h1 = "", True
            if tag == "time":
                self.time = attrs.get("datetime")
            return
        if tag in ("p", "div", "blockquote", "li", "h2", "h3", "h4", "h5", "h6", "hr", "ul", "ol"):
            self.flush()
            return
        if tag == "br":
            self.current.add("\n")
            return
        if tag in ("em", "i"):
            self.styles.append("em")
        elif tag == "sup":
            self.styles.append("sup")
        elif tag in ("strong", "b"):
            self.styles.append(None)
        if tag == "a":
            if "button" in (attrs.get("class") or "").split():
                self.drop = 1
                self.link.append(None)
                return
            match = SAINT_LINK.match(attrs.get("href") or "")
            target = (match.group(1) or match.group(2)) if match else None
            if target and target not in self.known:
                self.unknown_links += 1
                target = None
            self.link.append(target)

    def handle_endtag(self, tag):
        if self.done or not self.in_article:
            return
        if tag == "article":
            self.depth -= 1
            if self.depth <= 0:
                self.flush()
                self.done = True
            return
        if self.drop:
            if tag in DROP or (tag == "a" and self.drop == 1 and self.link and self.link[-1] is None):
                self.drop -= 1
                if tag == "a" and self.link:
                    self.link.pop()
            return
        if tag == "header":
            self.header = False
            return
        if self.header:
            if tag == "h1":
                self.in_h1 = False
            return
        if tag in ("p", "div", "blockquote", "li", "h2", "h3", "h4", "h5", "h6", "ul", "ol"):
            self.flush()
        elif tag in ("em", "i", "sup", "strong", "b"):
            if self.styles:
                self.styles.pop()
        elif tag == "a":
            if self.link:
                self.link.pop()

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_data(self, data):
        if self.done or not self.in_article or self.drop:
            return
        if self.header:
            if self.in_h1:
                self.h1 += data
            return
        style = next((s for s in reversed(self.styles) if s), None)
        link = next((l for l in reversed(self.link) if l), None)
        self.current.add(data, style, link)


class TropariaParser(HTMLParser):
    """The day's troparia page: an h2 per saint, then an h3 and a paragraph per hymn."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.started = False
        self.done = False
        self.saints = []  # [(title, [hymn, ...])]
        self.where = None  # "h2", "h3", "p"
        self.buffer = ""
        self.hymn = None
        self.segments = []  # [(text, is_em)]
        self.em = 0

    def handle_starttag(self, tag, attrs):
        if self.done:
            return
        if tag == "aside":
            self.done = True
            return
        if tag == "article":
            self.started = True
        if not self.started:
            return
        if tag == "h2":
            self.where, self.buffer = "h2", ""
        elif tag == "h3":
            self.where, self.buffer = "h3", ""
        elif tag == "p" and self.hymn is not None:
            if self.segments:
                self.segments.append(("\n", False))
            self.where = "p"
        elif tag == "br" and self.where == "p":
            self.segments.append(("\n", False))
        elif tag == "em" and self.where == "p":
            self.em += 1

    def handle_endtag(self, tag):
        if self.done or not self.started:
            return
        if tag == "h2" and self.where == "h2":
            self.close_hymn()
            self.saints.append((self.buffer, []))
            self.where = None
        elif tag == "h3" and self.where == "h3":
            self.close_hymn()
            self.hymn = {"heading": self.buffer}
            self.segments = []
            self.where = None
        elif tag == "p" and self.where == "p":
            self.where = None
        elif tag == "em" and self.em:
            self.em -= 1
        elif tag == "article":
            self.close_hymn()

    def handle_data(self, data):
        if self.done or not self.started:
            return
        if self.where in ("h2", "h3"):
            self.buffer += data
        elif self.where == "p":
            self.segments.append((data, self.em > 0))

    def close_hymn(self):
        if self.hymn is None:
            return
        hymn = self.hymn
        self.hymn = None
        segments, self.segments = self.segments, []
        if not self.saints:
            return
        heading = WS.sub(" ", hymn["heading"]).strip()
        parts = re.split(r"\s+\u2014\s+", heading, maxsplit=1)
        out = {"kind": parts[0]}
        if len(parts) > 1:
            tone = re.match(r"^Tone\s+(\S+)$", parts[1])
            if tone:
                out["tone"] = tone.group(1)
            else:
                out["kind"] = heading
        # A line wholly in italics before the first break (the podoben) is the hymn's note.
        text_lines = []
        line, line_em, line_plain = "", True, False
        for text, is_em in segments + [("\n", False)]:
            pieces = text.split("\n")
            for index, piece in enumerate(pieces):
                if index > 0:
                    text_lines.append((line, line_em and not line_plain and line.strip() != ""))
                    line, line_em, line_plain = "", True, False
                line += piece
                if piece.strip() and not is_em:
                    line_plain = True
        note = None
        if text_lines and text_lines[0][1]:
            note = WS.sub(" ", text_lines[0][0]).strip()
            text_lines = text_lines[1:]
        lines = []
        for text, _ in text_lines:
            text = WS.sub(" ", text).strip()
            if not text:
                continue
            lines.extend(piece.strip() for piece in re.split(r"\s+/\s*|\s*/\s+", text) if piece.strip())
        if note:
            out["note"] = note
        out["lines"] = lines
        self.saints[-1][1].append(out)


class DayListParser(HTMLParser):
    """The day list: each saint's title (h2.name) and its OCA id (from the comment in the h2)."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.in_name = False
        self.buffer = ""
        self.ids = []
        self.saints = []  # [(id or None, title)]
        self.pending_id = None

    def handle_starttag(self, tag, attrs):
        if tag == "h2" and "name" in (dict(attrs).get("class") or "").split():
            self.in_name, self.buffer, self.pending_id = True, "", None

    def handle_comment(self, data):
        if self.in_name and data.strip().isdigit():
            self.pending_id = data.strip()

    def handle_endtag(self, tag):
        if tag == "h2" and self.in_name:
            self.in_name = False
            self.saints.append([self.pending_id, WS.sub(" ", self.buffer).strip()])

    def handle_data(self, data):
        if self.in_name:
            self.buffer += data


def main():
    if len(sys.argv) != 4:
        print(__doc__)
        sys.exit(2)
    raw, fixed_path, out_dir = sys.argv[1:]
    with open(fixed_path, encoding="utf-8") as handle:
        fixed = json.load(handle)
    known = {str(item[2]) for item in fixed}
    by_day = {}
    for mm, dd, sid, slug in fixed:
        by_day.setdefault(f"{mm}-{dd}", []).append((str(sid), slug))

    files = set(os.listdir(raw))
    life_files = {}
    for name in files:
        match = re.match(rf"^saints__lives__{YEAR}__(\d\d)__(\d\d)__(\d+)-(.*)\.html$", name)
        if match:
            life_files[match.group(3)] = name

    os.makedirs(out_dir, exist_ok=True)
    index = []
    days_map = {}
    all_days = {}
    unmatched = []
    report = {"hymnsFromOtherDay": [], "days": 0, "saints": 0, "lives": 0, "pending": 0, "hymns": 0, "unmatchedHymnSaints": [], "unknownLinks": 0, "missingDayList": [], "titleFromDayList": 0}

    for month in range(1, 13):
        for day in range(1, 32):
            key = f"{month:02d}-{day:02d}"
            list_name = f"saints__lives__{YEAR}__{month:02d}__{day:02d}.html"
            trop_name = f"saints__troparia__{YEAR}__{month:02d}__{day:02d}.html"
            if key not in by_day and list_name not in files:
                continue
            titles = {}
            if list_name in files:
                parser = DayListParser()
                parser.feed(read(os.path.join(raw, list_name)))
                titles = {sid: title for sid, title in parser.saints if sid}
            else:
                report["missingDayList"].append(key)

            hymn_saints = []
            if trop_name in files:
                parser = TropariaParser()
                parser.feed(read(os.path.join(raw, trop_name)))
                parser.close_hymn()
                hymn_saints = parser.saints

            saints = []
            for sid, slug in by_day.get(key, []):
                entry = {"id": sid, "slug": slug, "title": titles.get(sid, ""), "date": key}
                life_name = life_files.get(sid)
                if life_name:
                    parser = LifeParser(known)
                    parser.feed(read(os.path.join(raw, life_name)))
                    parser.flush()
                    report["unknownLinks"] += parser.unknown_links
                    if parser.h1 and parser.h1.strip():
                        entry["title"] = WS.sub(" ", parser.h1).strip()
                    entry["life"] = parser.paragraphs
                    report["lives"] += 1
                else:
                    entry["life"] = []
                    entry["lifePending"] = True
                    report["pending"] += 1
                    report["titleFromDayList"] += 1
                entry["hymns"] = []
                saints.append(entry)

            # Hymns go to the saint whose title matches the h2 (the life's h1 or the day list's title).
            names = {}
            for entry in saints:
                for title in {entry["title"], titles.get(entry["id"], "")}:
                    if title:
                        names.setdefault(norm_title(title), entry)
            for title, hymns in hymn_saints:
                entry = names.get(norm_title(title))
                if entry is None:
                    unmatched.append({"date": key, "title": WS.sub(" ", title).strip(), "hymnList": hymns})
                    continue
                entry["hymns"].extend(hymns)
                report["hymns"] += len(hymns)

            all_days[key] = saints

    # In the download's year a few fixed feasts are kept on another day (moved out of Holy or Bright Week), so their
    # hymns sit on that day's page. A saint left with no hymns takes them from another day when exactly one unmatched
    # heading has its title.
    by_title = {}
    for item in unmatched:
        by_title.setdefault(norm_title(item["title"]), []).append(item)
    for saints in all_days.values():
        for entry in saints:
            if entry["hymns"]:
                continue
            found = by_title.get(norm_title(entry["title"]), [])
            if len(found) == 1 and not found[0].get("used"):
                entry["hymns"].extend(found[0]["hymnList"])
                report["hymns"] += len(found[0]["hymnList"])
                found[0]["used"] = True
                report["hymnsFromOtherDay"].append({"id": entry["id"], "date": entry["date"], "from": found[0]["date"]})
    report["unmatchedHymnSaints"] = [
        {"date": item["date"], "title": item["title"], "hymns": len(item["hymnList"])} for item in unmatched if not item.get("used")
    ]

    for key, saints in all_days.items():
        for entry in saints:
            index.append([entry["id"], entry["title"], key])
        days_map[key] = [entry["id"] for entry in saints]
        report["days"] += 1
        report["saints"] += len(saints)
        with open(os.path.join(out_dir, f"{key}.json"), "w", encoding="utf-8") as handle:
            json.dump({"date": key, "saints": saints}, handle, ensure_ascii=False, separators=(",", ":"))

    with open(os.path.join(out_dir, "index.json"), "w", encoding="utf-8") as handle:
        json.dump(index, handle, ensure_ascii=False, separators=(",", ":"))

    app_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    with open(os.path.join(app_root, "src", "content", "ocaSaintDays.json"), "w", encoding="utf-8") as handle:
        json.dump(days_map, handle, separators=(",", ":"))

    total = sum(os.path.getsize(os.path.join(out_dir, name)) for name in os.listdir(out_dir) if name.endswith(".json"))
    report["outputBytes"] = total
    report["unmatchedHymnCount"] = sum(item["hymns"] for item in report["unmatchedHymnSaints"])
    print(json.dumps(report, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
