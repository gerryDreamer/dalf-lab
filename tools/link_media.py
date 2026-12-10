#!/usr/bin/env python3
"""
link_media.py — Ajoute la vidéo YouTube et l'audio dans le JSON.
- Manuel A : video_url (bande-annonce) + audio (piste_01)
- Cahier CO : video_url (bande-annonce) + audio (piste_02)
"""
import json

JSON_FILE = "data/edito-c1.final-tree.json"
YOUTUBE_EMBED = "https://www.youtube.com/embed/YecNA3DW334"

with open(JSON_FILE, encoding="utf-8") as f:
    data = json.load(f)

theme = data["themes"][0]

# 1. Manuel A — COA (vidéo + audio)
conteneurA = next(c for c in theme["parties"]["manuel"]["conteneurs"] if c["lettre"] == "A")
sectA = conteneurA["sections"][0]
sectA["video_url"] = YOUTUBE_EMBED
sectA["audio"] = "editoc1_piste_01.mp3"  # (déjà là, on s'assure)
print(f"✅ Manuel A : vidéo + audio ajoutés")

# 2. Cahier — Comprehension orale (vidéo + audio)
for s in theme["parties"]["cahier"]["sections"]:
    if s.get("type") == "comprehension_orale":
        s["video_url"] = YOUTUBE_EMBED
        s["audio"] = "editoc1_piste_02.mp3"
        print(f"✅ Cahier '{s.get('titre')}' : vidéo + audio ajoutés")

with open(JSON_FILE, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"\n✅ JSON mis à jour : {JSON_FILE}")
