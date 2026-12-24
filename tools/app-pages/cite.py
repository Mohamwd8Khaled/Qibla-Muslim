import re

COLL = [
    (r"Sahihul?[\s-]?Jami'?\s?As[\s-]?Saghir", "صحيح الجامع الصغير"),
    (r"Sahih\s+At[\s-]?Tirmidhi", "صحيح الترمذي"),
    (r"Sahih\s+Abu\s?Dawud", "صحيح أبي داود"),
    (r"Sahih\s+Ibn\s?Majah", "صحيح ابن ماجه"),
    (r"Sahih\s+An[\s-]?Nasa'?i", "صحيح النسائي"),
    (r"Sahih\s+Al[\s-]?Bukhari", "صحيح البخاري"),
    (r"Fathul[\s-]?Bari", "فتح الباري"),
    (r"Al[\s-]?Bukhari|Bukhari", "البخاري"),
    (r"Muslim", "مسلم"),
    (r"Abu\s?Dawud", "أبو داود"),
    (r"At[\s-]?Tirmidhi|Tirmidhi", "الترمذي"),
    (r"An[\s-]?Nasa'?i", "النسائي"),
    (r"Ibn\s?Majah", "ابن ماجه"),
    (r"Al[\s-]?Hakim", "الحاكم"),
    (r"Ibn\s?As[\s-]?Sunni", "ابن السني"),
    (r"Al[\s-]?Albani", "الألباني"),
    (r"\bAhmad\b", "أحمد"),
    (r"Ad[\s-]?Darimi", "الدارمي"),
    (r"Al[\s-]?Bayhaqi", "البيهقي"),
    (r"Malik", "مالك"),
]
NUMRE = r"(\d+\s*[:/]\s*\d+(?:\s*-\s*\d+)?|\d{1,5})"
TOK = re.compile("|".join("(?P<c%d>%s)" % (i, p) for i, (p, a) in enumerate(COLL)) + r"|(?P<n>" + NUMRE + ")")
LABEL = {i: a for i, (p, a) in enumerate(COLL)}


def cite(en):
    if not en:
        return ""
    s = en.replace("\n", " ")
    s = re.sub(r"\s+", " ", s)
    s = s.replace("cf.", " ").replace("no.", " ").replace("No.", " ")
    s = re.sub(r"(\d+)\s*:\s*(\d+)", r"\1:\2", s)
    quran = re.findall(r"(?:Qur'?an|Quran)[^;.]*?(\d+:\d+(?:-\d+)?)", s)
    entries = []
    for m in TOK.finditer(s):
        if m.lastgroup == "n":
            num = m.group("n").replace(" ", "")
            if entries and entries[-1]["num"] is None:
                entries[-1]["num"] = num
            elif entries:
                entries[-1].setdefault("extra", []).append(num)
        else:
            idx = int(m.lastgroup[1:])
            entries.append({"label": LABEL[idx], "num": None})
    merged = []
    for e in entries:
        if e["label"] == "فتح الباري" and merged and merged[-1]["label"] == "البخاري":
            merged[-1]["label"] = "البخاري، فتح الباري"
            merged[-1]["num"] = e["num"]
        elif e["label"] == "الألباني" and merged and merged[-1]["label"].startswith("صحيح"):
            merged[-1]["label"] += " (الألباني)"
        else:
            merged.append(e)
    fixed = []
    for e in merged:
        if e["label"].startswith("صحيح") and fixed and fixed[-1]["label"] == "الألباني":
            fixed.pop()
            e["label"] += " (الألباني)"
        fixed.append(e)
    merged = fixed
    out = []
    if quran:
        out.append("القرآن " + quran[0])
    for e in merged:
        t = e["label"]
        if e["num"]:
            t += " " + e["num"]
        if t and t not in out:
            out.append(t)
    return "؛ ".join(out)


if __name__ == "__main__":
    tests = [
        "Al-Bukhari, cf. Al-Asqalani, Fathul-Bari 11/113; Muslim 4/2083",
        "Abu Dawud 4/325, At-Tirmidhi 5/490. See also Al-Albani, Sahih At-Tirmidhi 3/151",
        "Abu Dawud, Ibn Majah, An-Nasa'i, At-Tirmidhi. See also Al-Albani, Sahih At-Tirmidhi 3/152 and Sahih Ibn Majah 2/336",
        "Ahmad 2/403, Ibn Majah 2/943. See also Al-Albani, Sahih Ibn Majah 2/133.",
        "Qur'an Al-'Imran 3: 190-200; Al-Bukhari, cf. Al-Asqalani, Fathul-Bari 8/237; Muslim 1/530.",
        "Abu Dawud (no. 2041). Al-Albani graded it good in Sahih Abu Dawud 1/383.",
        "Muslim 4/2080.",
    ]
    for t in tests:
        print(cite(t))
