#!/usr/bin/env python3
"""
Module 10: Automated Social & Humanitarian Events Updater
Fetches latest Chinese & Global humanitarian/social reports from public RSS feeds
(UN News Chinese, Global Voices Chinese, Google News Social/Humanitarian feeds),
deduplicates against data/events.json, and updates data/events.json + data/events.js.
Usage:
  python3 scripts/auto_update_events.py
"""
import json
import os
import re
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime
from email.utils import parsedate_to_datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JSON_PATH = os.path.join(ROOT, "data", "events.json")
JS_PATH = os.path.join(ROOT, "data", "events.js")

FEEDS = [
    ("https://news.un.org/feed/subscribe/zh/news/topic/women/rss.xml", "women", "global", "联合国妇女与人权焦点"),
    ("https://news.un.org/feed/subscribe/zh/news/topic/human-rights/rss.xml", "global_crisis", "global", "联合国人权与人道危机"),
    ("https://news.un.org/feed/subscribe/zh/news/topic/climate-change/rss.xml", "eco", "global", "全球气候与生态"),
    ("https://zhs.globalvoices.org/feed/", "global_crisis", "global", "全球之声民间观察"),
]

def clean_html(raw):
    text = re.sub(r"<[^>]+>", "", raw or "")
    return re.sub(r"\s+", " ", text).strip()

def bigrams(s):
    s = re.sub(r"[\s\W_]+", "", s.lower())
    return {s[i:i+2] for i in range(len(s) - 1)} if len(s) >= 2 else {s}

def main():
    with open(JSON_PATH, "r", encoding="utf-8") as f:
        pkg = json.load(f)
    events = pkg.get("events", [])
    existing_bg = [bigrams(e["title"]) for e in events]

    added = 0
    for url, default_cat, region, loc_label in FEEDS:
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "SocialImpactAtlasUpdater/1.0"})
            with urllib.request.urlopen(req, timeout=15) as resp:
                xml_bytes = resp.read()
            root = ET.fromstring(xml_bytes)
            for item in root.findall(".//item")[:10]:
                title = clean_html(item.findtext("title"))
                desc = clean_html(item.findtext("description"))[:140]
                pub = item.findtext("pubDate")
                if not title or not pub:
                    continue
                try:
                    dt = parsedate_to_datetime(pub)
                except Exception:
                    dt = datetime.utcnow()
                m_key = dt.strftime("%Y-%m")
                day = dt.day
                bt = bigrams(title)
                if any(len(bt & ebt) / max(1, min(len(bt), len(ebt))) >= 0.45 for ebt in existing_bg):
                    continue
                new_ev = {
                    "id": f"auto-{dt.strftime('%Y%m%d')}-{len(events)+1}",
                    "month": m_key,
                    "day": day,
                    "dateDisplay": dt.strftime("%Y-%m-%d"),
                    "title": title[:48],
                    "cat": default_cat,
                    "region": region,
                    "location": loc_label,
                    "vis": "restricted",
                    "geoTags": ["全球跨国议题"] if region == "global" else ["全国性议题"],
                    "summary": desc or title,
                    "action": "追踪一手信源后续进展，结合跨学科方法整理成独立观察卡片或社区科普议题。"
                }
                events.append(new_ev)
                existing_bg.append(bt)
                added += 1
        except Exception as exc:
            print(f"[WARN] Feed {url} skipped: {exc}")

    if added > 0:
        events.sort(key=lambda x: (x["month"], x["day"] if x.get("day") else 99))
        pkg["events"] = events
        with open(JSON_PATH, "w", encoding="utf-8") as f:
            json.dump(pkg, f, ensure_ascii=False, indent=2)
        with open(JS_PATH, "w", encoding="utf-8") as f:
            f.write("window.SOCIAL_EVENTS = " + json.dumps(events, ensure_ascii=False) + ";\n")
            f.write("window.UNDERGROUND_CURRENTS = " + json.dumps(pkg.get("underground", []), ensure_ascii=False) + ";\n")
        print(f"Successfully appended {added} new events! Total now: {len(events)}")
    else:
        print(f"No new unique events needed. Total remains: {len(events)}")

if __name__ == "__main__":
    main()
