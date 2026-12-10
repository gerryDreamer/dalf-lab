#!/usr/bin/env python3
"""Déplace les images de images/ vers images/theme-N/ selon le JSON."""
import json
import shutil
from pathlib import Path

ROOT = Path(__file__).parent.parent
IMAGES_DIR = ROOT / "images"

JSON_FILES = [
    ROOT / "data" / "edito-c1.final-tree.json",
    ROOT / "data" / "theme2.json",
]

def process(json_path):
    if not json_path.exists():
        print(f"⚠️  Introuvable : {json_path}")
        return 0

    print(f"\n📂 {json_path.relative_to(ROOT)}")
    data = json.loads(json_path.read_text(encoding="utf-8"))

    # Détecte le format
    themes = data["themes"] if "themes" in data else [data]
    moved = 0

    for theme in themes:
        theme_num = theme.get("theme")
        if not theme_num:
            continue
        theme_dir = IMAGES_DIR / f"theme-{theme_num}"
        theme_dir.mkdir(parents=True, exist_ok=True)

        # Toutes les sections
        sections = list(theme.get("parties", {}).get("cahier", {}).get("sections", []))
        for c in theme.get("parties", {}).get("manuel", {}).get("conteneurs", []):
            sections.extend(c.get("sections", []))

        for section in sections:
            for card in section.get("flashcards", []):
                url = card.get("image_url", "")
                if not url or url.startswith("http"):
                    continue
                # url = "images/avocat.jpg" → src = images/avocat.jpg
                src = ROOT / url
                if not src.exists():
                    print(f"  ⚠️  Manquant : {url}")
                    continue
                # destination : images/theme-N/avocat.jpg
                dst = theme_dir / src.name
                if not dst.exists():
                    shutil.move(str(src), str(dst))
                    moved += 1
                # Met à jour le JSON
                new_url = dst.relative_to(ROOT).as_posix()
                card["image_url"] = new_url
                print(f"  ✅ {url} → {new_url}")

    json_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"💾 {json_path.name} mis à jour ({moved} fichier(s) déplacé(s))")
    return moved

if __name__ == "__main__":
    total = 0
    for j in JSON_FILES:
        total += process(j)
    print(f"\n{'='*50}\n✅ {total} fichier(s) déplacé(s)\n{'='*50}")
