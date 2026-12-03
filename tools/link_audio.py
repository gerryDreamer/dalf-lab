#!/usr/bin/env python3
"""
link_audio.py — Relie les fichiers audio aux sections CO/COA du Manuel.
Thème 1 : Manuel A (bande-annonce) + Manuel C (équithérapie).
Le Cahier reste sans audio (utilise les médias du Manuel).
"""
import json

JSON_FILE = "data/edito-c1.final-tree.json"

with open(JSON_FILE, encoding="utf-8") as f:
    data = json.load(f)

theme = data["themes"][0]

# --- Manuel A : comprehension_audiovisuelle (bande-annonce) ---
conteneurA = next(c for c in theme["parties"]["manuel"]["conteneurs"] if c["lettre"] == "A")
sectA = conteneurA["sections"][0]
if "audiovisuelle" in sectA.get("type", "").lower():
    sectA["audio"] = "editoc1_piste_01.mp3"
    print(f"✅ Manuel A → {sectA['audio']}")

# --- Manuel C : comprehension_orale (équithérapie) ---
conteneurC = next(c for c in theme["parties"]["manuel"]["conteneurs"] if c["lettre"] == "C")
sectC = conteneurC["sections"][0]
if "orale" in sectC.get("type", "").lower():
    sectC["audio"] = "editoc1_piste_02.mp3"
    print(f"✅ Manuel C → {sectC['audio']}")

# --- Cahier : ne rien mettre (pas d'audio propre) ---
print("⏩ Cahier → pas d'audio (utilise les médias du Manuel)")

with open(JSON_FILE, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"\n✅ JSON mis à jour : {JSON_FILE}")
