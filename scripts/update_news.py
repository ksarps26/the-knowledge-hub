#!/usr/bin/env python3
"""Build a static news.json file from public RSS/Atom feeds for The Knowledge Hub."""
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from html import unescape
from urllib.request import Request, urlopen
from urllib.parse import urlparse
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path

FEEDS = [
    ("education", "UK Education", "https://www.gov.uk/government/organisations/department-for-education.atom"),
    ("education", "UK Education", "https://www.gov.uk/government/organisations/ofsted.atom"),
    ("education", "UK Education", "https://feeds.bbci.co.uk/news/education/rss.xml"),
    ("civic", "UK Policy", "https://www.gov.uk/government/announcements.atom"),
    ("civic", "UK Policy", "https://www.ons.gov.uk/releasecalendar/rss"),
    ("business", "Business", "https://feeds.bbci.co.uk/news/business/rss.xml"),
    ("business", "Business", "https://www.theguardian.com/business/rss"),
    ("sport", "Sport", "https://feeds.bbci.co.uk/sport/football/rss.xml"),
    ("sport", "Sport", "https://feeds.bbci.co.uk/sport/rss.xml"),
    ("investing", "Investing", "https://www.ft.com/markets?format=rss"),
    ("economics", "Economics", "https://www.bankofengland.co.uk/rss/news"),
    ("economics", "Economics", "https://feeds.bbci.co.uk/news/business/economy/rss.xml"),
    ("geopolitics", "World affairs", "https://feeds.bbci.co.uk/news/world/rss.xml"),
    ("geopolitics", "World affairs", "https://www.theguardian.com/world/rss"),
    ("science", "Science", "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml"),
    ("science", "Science", "https://www.nature.com/subjects/scientific-community.rss"),
    ("technology", "Technology", "https://feeds.bbci.co.uk/news/technology/rss.xml"),
    ("technology", "Technology", "https://www.technologyreview.com/feed/"),
    ("health", "Health", "https://feeds.bbci.co.uk/news/health/rss.xml"),
]

OUT = Path("news.json")
HEADERS = {"User-Agent": "TheKnowledgeHub/1.0 (personal RSS reader; public feed fetch)"}

def local_name(tag):
    return tag.rsplit("}", 1)[-1].lower()

def child_text(node, names):
    for child in list(node):
        if local_name(child.tag) in names:
            return "".join(child.itertext()).strip()
    return ""

def clean_html(value):
    value = unescape(value or "")
    value = re.sub(r"<script\b[^>]*>.*?</script>", " ", value, flags=re.I|re.S)
    value = re.sub(r"<style\b[^>]*>.*?</style>", " ", value, flags=re.I|re.S)
    value = re.sub(r"<[^>]+>", " ", value)
    return re.sub(r"\s+", " ", value).strip()

def parse_date(value):
    if not value:
        return ""
    try:
        dt = parsedate_to_datetime(value)
    except Exception:
        try:
            dt = datetime.fromisoformat(value.replace("Z", "+00:00"))
        except Exception:
            return ""
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc).isoformat()

def extract_items(root, category, label, feed_url):
    found = []
    for node in root.iter():
        if local_name(node.tag) not in ("item", "entry"):
            continue
        title = clean_html(child_text(node, {"title"}))
        summary = clean_html(child_text(node, {"description", "summary", "content", "encoded"}))
        link = ""
        for child in list(node):
            if local_name(child.tag) == "link":
                href = child.attrib.get("href", "").strip()
                text = (child.text or "").strip()
                link = href or text
                if link:
                    break
        if not link:
            link = child_text(node, {"guid", "id"})
        if not (title and link.startswith(("http://", "https://"))):
            continue
        date = child_text(node, {"pubdate", "published", "updated", "date", "issued"})
        found.append({
            "category": category,
            "category_label": label,
            "title": title[:300],
            "summary": summary[:650],
            "url": link,
            "published": parse_date(date),
            "source": urlparse(feed_url).netloc.replace("www.", ""),
        })
    return found

def main():
    items, errors, seen = [], [], set()
    for category, label, url in FEEDS:
        try:
            req = Request(url, headers=HEADERS)
            with urlopen(req, timeout=25) as response:
                payload = response.read(5_000_000)
            root = ET.fromstring(payload)
            batch = extract_items(root, category, label, url)
            if not batch:
                errors.append({"feed": url, "error": "No readable items in feed"})
            for item in batch:
                key = item["url"].split("#")[0].rstrip("/")
                if key in seen:
                    continue
                seen.add(key)
                items.append(item)
        except Exception as exc:
            errors.append({"feed": url, "error": str(exc)[:180]})
    items.sort(key=lambda x: x["published"] or "", reverse=True)
    payload = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "item_count": len(items),
        "items": items[:180],
        "feed_errors": errors,
        "note": "Headlines and excerpts are provided by the original RSS/Atom publishers."
    }
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {len(payload['items'])} stories; {len(errors)} feed errors.")

if __name__ == "__main__":
    main()
