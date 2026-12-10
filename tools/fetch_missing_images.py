#!/usr/bin/env python3
"""
fetch_missing_images.py (v2) — Télécharge les images manquantes pour tous les thèmes.
Traite à la fois data/edito-c1.final-tree.json et data/theme2.json.
Ne touche qu'aux cartes sans image_url.
"""
import json
import os
import re
import shutil
import time
import unicodedata
from datetime import datetime
from pathlib import Path
import requests

# --- Chargement .env ---
ENV = {}
if Path(".env").exists():
    with open(".env", encoding="utf-8") as f:
        for line in f:
            if "=" in line and not line.strip().startswith("#"):
                k, v = line.strip().split("=", 1)
                ENV[k.strip()] = v.strip().strip('"').strip("'")

API_KEY = ENV.get("PIXABAY_API_KEY")
if not API_KEY:
    print("❌ Ajoute PIXABAY_API_KEY dans .env")
    raise SystemExit(1)

# Liste des fichiers à traiter
FICHIERS = [
    "data/edito-c1.final-tree.json",
    "data/theme2.json",
]

IMAGES_DIR = Path("images")
IMAGES_DIR.mkdir(exist_ok=True)

def slugify(text: str) -> str:
    t = text.lower()
    for prefix in ["le/la ", "l'", "le ", "la ", "les ", "un ", "une ", "des "]:
        if t.startswith(prefix):
            t = t[len(prefix):]
    t = t.split("(")[0]
    t = unicodedata.normalize("NFD", t)
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    return t[:60]

def clean_query(recto: str) -> str:
    q = recto.split("(")[0]
    q = q.replace("Le/la ", "").replace("L'", "").replace("le/la ", "")
    q = q.replace("/", " ").replace("un ", "").replace("une ", "").strip()
    return q

def get_themes(data):
    """Retourne la liste des thèmes, que le fichier soit plat ou contienne 'themes'."""
    if "theme" in data and "parties" in data:
        return [data]  # Fichier plat (un seul thème)
    return data.get("themes", [])

def traiter_fichier(fichier: str, stats: dict):
    print(f"\n{'='*60}")
    print(f"📂 Traitement de {fichier}")
    print('='*60)

    with open(fichier, encoding="utf-8") as f:
        data = json.load(f)

    # Backup automatique
    backup = f"{fichier}.bak_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
    shutil.copy(fichier, backup)
    print(f"💾 Backup : {backup}")

    themes = get_themes(data)
    modified = False

    for theme in themes:
        num_theme = theme.get("theme", "?")
        cahier = theme.get("parties", {}).get("cahier", {})
        sections = cahier.get("sections", [])

        for section in sections:
            if section.get("type") != "vocabulaire":
                continue
            cards = section.get("flashcards", [])
            print(f"\n🔍 Thème {num_theme} — '{section.get('titre', '?')}' ({len(cards)} cartes)")

            for card in cards:
                recto = card.get("recto", "?")
                current = card.get("image_url", "")

                # Déjà une image ?
                if current and not current.startswith(("http://", "https://")):
                    if (IMAGES_DIR / Path(current).name).exists() or Path(current).exists():
                        stats["skip"] += 1
                        continue

                # Pas de query possible ?
                query = clean_query(recto)
                if not query:
                    print(f"  ⚠️  {recto} (pas de requête)")
                    stats["miss"] += 1
                    continue

                slug = slugify(recto)
                if not slug:
                    print(f"  ⚠️  {recto} (slug vide)")
                    stats["miss"] += 1
                    continue

                local_file = IMAGES_DIR / f"{slug}.jpg"
                local_path = f"images/{slug}.jpg"

                # Déjà sur le disque ?
                if local_file.exists():
                    card["image_url"] = local_path
                    print(f"  ⏩ {recto} (fichier local existant)")
                    stats["skip"] += 1
                    modified = True
                    continue

                # Appel API Pixabay
                url = (
                    f"https://pixabay.com/api/?key={API_KEY}"
                    f"&q={requests.utils.quote(query)}"
                    f"&image_type=photo&per_page=3&safesearch=true&lang=fr"
                )
                try:
                    r = requests.get(url, timeout=10)
                    r.raise_for_status()
                    hits = r.json().get("hits", [])
                    if not hits:
                        print(f"  ⚠️  {recto} (aucun résultat)")
                        stats["miss"] += 1
                        card["image_url"] = ""
                        modified = True
                        continue

                    img_url = hits[0].get("largeImageURL") or hits[0].get("webformatURL")
                    if not img_url:
                        stats["miss"] += 1
                        continue

                    img_resp = requests.get(img_url, timeout=15)
                    img_resp.raise_for_status()
                    if len(img_resp.content) < 1024:
                        print(f"  ⚠️  {recto} (image trop petite)")
                        stats["err"] += 1
                        continue

                    local_file.write_bytes(img_resp.content)
                    card["image_url"] = local_path
                    size_kb = len(img_resp.content) / 1024
                    print(f"  ✅ {recto} → {local_path} ({size_kb:.0f} Ko)")
                    stats["ok"] += 1
                    modified = True

                except Exception as e:
                    print(f"  ❌ {recto} → {e}")
                    stats["err"] += 1

                time.sleep(0.4)

    # Sauvegarder si modifié
    if modified:
        with open(fichier, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(f"\n✅ {fichier} mis à jour.")
    else:
        print(f"\n⏩ {fichier} non modifié (rien à faire).")


# --- Main ---
stats = {"ok": 0, "miss": 0, "err": 0, "skip": 0}

for fichier in FICHIERS:
    if not Path(fichier).exists():
        print(f"⚠️  {fichier} introuvable, on passe.")
        continue
    traiter_fichier(fichier, stats)

print("\n" + "═" * 60)
print("📊 BILAN GLOBAL :")
print(f"   ✅ Téléchargées  : {stats['ok']}")
print(f"   ⏩ Déjà présentes : {stats['skip']}")
print(f"   ⚠️  Introuvables  : {stats['miss']}")
print(f"   ❌ Erreurs       : {stats['err']}")
print("═" * 60)
