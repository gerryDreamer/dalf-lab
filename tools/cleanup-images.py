#!/usr/bin/env python3
"""Nettoie après move-images.py : orphelines, URLs manquantes, dossiers vides."""
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).parent.parent
IMAGES_DIR = ROOT / "images"

# Associe chaque image orpheline à son thème (manuel)
THEME_MAP = {
    # Thème 1 (justice)
    "acceder-a-la-restauration.jpg": 1,
    "arrangement-de-peine.jpg": 1,
    "autorite-judiciaire.jpg": 1,
    "comprendre-la-repercussion.jpg": 1,
    "defense.jpg": 1,
    "entreprendre-une-demarche-therapeutique.jpg": 1,
    "etre-implique.jpg": 1,
    "garde-des-sceaux.jpg": 1,
    "juge-d-application-des-peines.jpg": 1,
    "juger.jpg": 1,
    "magistrat-du-parquet.jpg": 1,
    "maltraitance.jpg": 1,
    "mediation.jpg": 1,
    "ministere-public.jpg": 1,
    "passible.jpg": 1,
    "proces.jpg": 1,
    "protection-judiciaire-de-la-jeunesse.jpg": 1,
    "services-de-police.jpg": 1,
}

print("🧹 Nettoyage des images orphelines...")
for fname, theme_num in THEME_MAP.items():
    src = IMAGES_DIR / fname
    if src.exists():
        dst = IMAGES_DIR / f"theme-{theme_num}" / fname
        shutil.move(str(src), str(dst))
        print(f"  ✅ {fname} → theme-{theme_num}/")

print("\n🧹 Nettoyage des dossiers vides...")
for d in IMAGES_DIR.iterdir():
    if d.is_dir() and d.name.startswith("theme-") and not any(d.iterdir()):
        d.rmdir()
        print(f"  ✅ Supprimé {d.name}/ (vide)")

print("\n🧹 Correction des image_url manquantes (Thème 2)...")
theme2 = ROOT / "data" / "theme2.json"
if theme2.exists():
    data = json.loads(theme2.read_text(encoding="utf-8"))
    fixed = 0
    for section in data.get("parties", {}).get("cahier", {}).get("sections", []):
        for card in section.get("flashcards", []):
            url = card.get("image_url", "")
            # Si URL locale mais fichier absent
            if url and not url.startswith("http"):
                if not (ROOT / url).exists():
                    card["image_url"] = ""
                    fixed += 1
                    print(f"  🔧 {card.get('recto', '?')} : image_url → ''")
    theme2.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"  💾 {fixed} image(s) manquante(s) corrigée(s)")

print("\n✅ Nettoyage terminé !")
