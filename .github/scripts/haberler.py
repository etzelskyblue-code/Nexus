"""Google Haberler RSS'ten AGS ve savcılık sınavı başlıklarını derler."""
import json, urllib.parse, urllib.request, xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime

QUERIES = {
    "ags": '"AGS" (MEB OR ÖSYM OR öğretmen) sınav when:45d',
    "savci": '"savcı yardımcılığı" sınav when:45d',
}
TR = timezone(timedelta(hours=3))


def parse(xml):
    items = []
    for it in ET.fromstring(xml).iter("item"):
        title, link, source = it.findtext("title", ""), it.findtext("link", ""), it.findtext("source", "")
        if source and title.endswith(" - " + source):
            title = title[: -len(source) - 3]
        try:
            when = parsedate_to_datetime(it.findtext("pubDate", "")).astimezone(TR)
        except (TypeError, ValueError):
            continue
        if title and link.startswith("https://"):
            items.append((when, {"t": title, "u": link, "k": source, "d": when.strftime("%d.%m.%Y")}))
    items.sort(key=lambda x: x[0], reverse=True)
    return [x[1] for x in items[:25]]


def main():
    out = {}
    for key, q in QUERIES.items():
        url = "https://news.google.com/rss/search?" + urllib.parse.urlencode({"q": q, "hl": "tr", "gl": "TR", "ceid": "TR:tr"})
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        out[key] = parse(urllib.request.urlopen(req, timeout=30).read())
    if not any(out.values()):
        raise SystemExit("Haber bulunamadı; eski dosya korunuyor")
    out["guncellendi"] = datetime.now(TR).strftime("%d.%m.%Y %H:%M")
    with open("haberler-oto.json", "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
