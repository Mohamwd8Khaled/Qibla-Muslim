import json, glob, re, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cite import cite

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
os.makedirs(OUT, exist_ok=True)


STOP = {"the","a","an","of","in","at","for","when","and","to","with","on","by","or","is","from","that","which","his","her","one","what","he","she","it","do","does","after","before"}


def slugify(en, n):
    words = [w for w in re.sub(r"[^a-z0-9 ]+", " ", en.lower()).split() if w]
    keep = [w for w in words if w not in STOP] or words
    s = "-".join(keep[:4])[:44].strip("-")
    return s or ("bab-%d" % n)


# ---------- adhkar ----------
cats = []
seen = {}
files = sorted(glob.glob("/tmp/dhikr/cat-*.json"), key=lambda p: int(re.search(r"cat-(\d+)", p).group(1)))
for f in files:
    data = json.load(open(f))["data"]
    c = data["category"]
    n = int(c["number"])
    slug = slugify(c["en"], n)
    if slug in seen:
        seen[slug] += 1
        slug = "%s-%d" % (slug, seen[slug])
    else:
        seen[slug] = 1
    items = []
    for dua in data["duas"]:
        body = (dua.get("ar", {}) or {}).get("body") or ""
        body = re.sub(r"</p>\s*<p>", "\n\n", body)
        body = re.sub(r"<[^>]+>", "", body)
        body = body.replace("&nbsp;", " ")
        paras = [re.sub(r"[ \t]+", " ", p).strip() for p in body.split("\n")]
        paras = [p for p in paras if p]
        ref = ""
        eb = (dua.get("en", {}) or {}).get("body", "")
        m = re.search(r'hisn_english_reference">(.*?)</span>', eb, re.S)
        if m:
            ref = cite(m.group(1))
        items.append({"text": paras, "repeat": dua.get("repeatCount") or 1, "ref": ref})
    cats.append({"n": n, "ar": c["ar"], "en": c["en"], "slug": slug, "items": items})

json.dump(
    {
        "source": "حصن المسلم من أذكار الكتاب والسنة — د. سعيد بن علي بن وهف القحطاني",
        "sections": cats,
    },
    open(os.path.join(OUT, "adhkar.json"), "w", encoding="utf-8"),
    ensure_ascii=False,
    indent=1,
)

tot = sum(len(c["items"]) for c in cats)
noref = sum(1 for c in cats for i in c["items"] if not i["ref"])
print("adhkar: sections", len(cats), "items", tot, "without ref", noref)
for c in cats:
    for i in c["items"]:
        if not i["ref"]:
            print("  no-ref in", c["ar"], "|", (i["text"][0][:60] if i["text"] else ""))

# ---------- names ----------
names = []
meta = json.load(open("/tmp/hnames.json", encoding="utf-8-sig"))
order = {n["slug"]: n["id"] for n in meta["names"]}
for f in glob.glob("/tmp/names/*.json"):
    d = json.load(open(f, encoding="utf-8-sig"))
    if not d.get("name"):
        continue
    names.append({
        "id": d.get("id"),
        "slug": d.get("slug"),
        "name": d.get("name"),
        "translit": d.get("transliteration"),
        "meaning": d.get("meaningShort"),
        "ling": d.get("meaningLinguistic"),
        "shariah": d.get("meaningShariah"),
        "root": d.get("root"),
        "explanation": d.get("explanation"),
        "quran": d.get("quranRefs") or [],
        "hadith": d.get("hadithRefs") or [],
        "scholars": d.get("scholars") or [],
        "url": d.get("url"),
    })
names.sort(key=lambda x: order.get(x["slug"], 999))
json.dump(
    {
        "source": "منصة HUSNA حُسنى — noor-al-asmaa.lovable.app",
        "license": "CC-BY-4.0",
        "names": names,
    },
    open(os.path.join(OUT, "names.json"), "w", encoding="utf-8"),
    ensure_ascii=False,
    indent=1,
)
print("names:", len(names), "first:", names[0]["name"], "last:", names[-1]["name"])
print("with quran", sum(1 for n in names if n["quran"]), "with hadith", sum(1 for n in names if n["hadith"]))
