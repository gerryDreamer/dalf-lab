#!/usr/bin/env python3
"""
Réorganise les images des flashcards :
- Télécharge chaque image depuis son URL
- La range dans images/theme-{N}/
- Renomme avec un slug du recto
- Met à jour le JSON avec le chemin local
"""

import json
import os
import re
import time
import unicodedata
import urllib.request
from pathlib import Path

# --- Config ---
ROOT = Path(__file__).parent.parent  # racine du projet
IMAGES_DIR = ROOT / "images"
DELAY = 0.5  # secondes entre chaque téléchargement (politesse)

# Fichiers JSON à traiter (ordre : du plus spécifique au plus général)
JSON_FILES = [
    ROOT / "data" / "edito-c1.final-tree.json",
    ROOT / "data" / "theme2.json",
]

# --- Utilitaires ---

def slugify(text):
    """Transforme 'l'administration pénitentiaire' en 'administration-penitentiaire'."""
    if not text:
        return "image"
    # Enlève les accents
    text = unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode('utf-8')
    # Enlève apostrophes, guillemets, ponctuation
    text = re.sub(r"[''\"«»]", "", text)
    text = re.sub(r"[^\w\s-]", "", text).strip().lower()
    # Remplace espaces/underscores par tirets
    text = re.sub(r"[-\s]+", "-", text)
    # Tronque si trop long (limite filesystem)
    return text[:60] or "image"


def get_extension(url, default=".jpg"):
    """Déduit l'extension depuis l'URL."""
    match = re.search(r"\.(jpg|jpeg|png|webp|gif)", url.lower())
    return f".{match.group(1)}" if match else default


def download_image(url, filepath):
    """Télécharge une image. Retourne True si succès, False sinon."""
    if filepath.exists():
        print(f"    ⏭️  Existe déjà : {filepath.name}")
        return True
    try:
        req = urllib.request.Request(url, headers={
            "User-Agent": "Mozilla/5.0 (DALF-Lab image fetcher)"
        })
        with urllib.request.urlopen(req, timeout=15) as resp:
            filepath.write_bytes(resp.read())
        print(f"    ✅ {filepath.relative_to(ROOT)}")
        return True
    except Exception as e:
        print(f"    ❌ Échec pour {url[:60]}... : {e}")
        return False


def process_json(json_path):
    """Traite un fichier JSON : télécharge et met à jour les URLs."""
    if not json_path.exists():
        print(f"⚠️  Fichier introuvable : {json_path}")
        return 0, 0

    print(f"\n📂 Traitement de {json_path.relative_to(ROOT)}")
    with open(json_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    # On gère les 2 formats : {themes: [...]} (array) ou {theme: N, ...} (plat)
    if "themes" in data:
        themes = data["themes"]
        flat = False
    else:
        themes = [data]
        flat = True

    downloaded = 0
    skipped = 0

    for theme in themes:
        theme_num = theme.get("theme")
        if theme_num is None:
            print(f"  ⚠️  Thème sans numéro, ignoré")
            continue

        theme_dir = IMAGES_DIR / f"theme-{theme_num}"
        theme_dir.mkdir(parents=True, exist_ok=True)

        # Parcourt toutes les sections possibles
        sections = []
        sections.extend(theme.get("parties", {}).get("cahier", {}).get("sections", []))
        for conteneur in theme.get("parties", {}).get("manuel", {}).get("conteneurs", []):
            sections.extend(conteneur.get("sections", []))

        print(f"\n  🎨 Thème {theme_num} ({len(sections)} sections)")

        for section in sections:
            for card in section.get("flashcards", []):
                url = card.get("image_url", "")
                if not url or not url.startswith("http"):
                    skipped += 1
                    continue

                # Nom de fichier basé sur le recto
                base = slugify(card.get("recto", "image"))
                ext = get_extension(url)
                filename = f"{base}{ext}"
                filepath = theme_dir / filename

                # Évite les collisions (ajoute un suffixe)
                counter = 1
                while filepath.exists() and not url.startswith(str(filepath)):
                    filepath = theme_dir / f"{base}-{counter}{ext}"
                    counter += 1

                # Télécharge
                ok = download_image(url, filepath)
                if ok:
                    # Met à jour le JSON
                    rel_path = filepath.relative_to(ROOT).as_posix()
                    card["image_url"] = rel_path
                    downloaded += 1
                    time.sleep(DELAY)
                else:
                    skipped += 1

    # Sauvegarde
    with open(json_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"\n💾 {json_path.relative_to(ROOT)} mis à jour")

    return downloaded, skipped


def main():
    IMAGES_DIR.mkdir(exist_ok=True)
    total_dl, total_skip = 0, 0

    for json_path in JSON_FILES:
        dl, sk = process_json(json_path)
        total_dl += dl
        total_skip += sk

    print(f"\n{'='*50}")
    print(f"✅ Terminé : {total_dl} image(s) téléchargée(s), {total_skip} ignorée(s)")
    print(f"{'='*50}")


if __name__ == "__main__":
    main()
