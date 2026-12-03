#!/usr/bin/env python3
"""
fetch_images_v2.py — Télécharge les images Pixabay en local.

Corrige le bug : les URLs Pixabay (webformatURL) sont TEMPORAIRES.
On télécharge donc les fichiers dans images/ et on stocke le chemin LOCAL.

Usage :
    python3 tools/fetch_images_v2.py
    python3 tools/fetch_images_v2.py --dry-run   # sans télécharger

Prérequis :
    - PIXABAY_API_KEY dans .env
    - Dossier images/ existant (créé automatiquement si absent)
"""
import json
import os
import re
import sys
import time
import unicodedata
from pathlib import Path
import requests

# --- Options ---
DRY_RUN = "--dry-run" in sys.argv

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

INPUT  = "data/edito-c1.final-tree.json"
OUTPUT = "data/edito-c1.final-tree.json"
IMAGES_DIR = Path("images")
IMAGES_DIR.mkdir(exist_ok=True)

print(f"📁 Dossier images : {IMAGES_DIR.resolve()}")
print(f"📄 Fichier JSON   : {INPUT}")
print(f"🧪 Mode dry-run   : {DRY_RUN}")
print()

def slugify(text: str) -> str:
    """Transforme 'l'administration pénitentiaire' → 'administration-penitentiaire'."""
    # Enlève les articles français
    t = text.lower()
    for prefix in ["le/la ", "l'", "le ", "la ", "les ", "un ", "une ", "des "]:
        if t.startswith(prefix):
            t = t[len(prefix):]
    # Enlève parenthèses
    t = t.split("(")[0]
    # Normalise les accents
    t = unicodedata.normalize("NFD", t)
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    # Remplace tout ce qui n'est pas alphanumérique par des tirets
    t = re.sub(r"[^a-z0-9]+", "-", t).strip("-")
    return t[:60]  # max 60 chars

def clean_query(recto: str) -> str:
    """Nettoie le mot pour la requête Pixabay."""
    q = recto.split("(")[0]
    q = q.replace("Le/la ", "").replace("L'", "").replace("le/la ", "")
    q = q.replace("/", " ").replace("un ", "").replace("une ", "").strip()
    return q

def deja_local(url: str) -> bool:
    """Vrai si l'URL est déjà un chemin local existant."""
    if not url: return False
    if url.startswith(("http://", "https://")): return False
    return (IMAGES_DIR / Path(url).name).exists() or Path(url).exists()

# --- Chargement ---
with open(INPUT, encoding="utf-8") as f:
    data = json.load(f)

stats = {"ok": 0, "already": 0, "miss": 0, "err": 0, "no_query": 0}

for theme in data["themes"]:
    cahier = theme["parties"].get("cahier", {})
    for section in cahier.get("sections", []):
        if section.get("type") != "vocabulaire":
            continue
        cards = section.get("flashcards", [])
        print(f"🔍 Section '{section.get('titre', '?')}' — {len(cards)} cartes")
        print()

        for card in cards:
            recto = card.get("recto", "?")
            current = card.get("image_url", "")

            # Déjà en local ?
            if deja_local(current):
                print(f"  ⏩ {recto} (déjà local : {current})")
                stats["already"] += 1
                continue

            # Déjà une URL http (à re-télécharger)
            query = clean_query(recto)
            if not query:
                print(f"  ⚠️  {recto} (pas de requête possible)")
                stats["no_query"] += 1
                continue

            # Nom de fichier local
            slug = slugify(recto)
            if not slug:
                print(f"  ⚠️  {recto} (slug vide)")
                stats["no_query"] += 1
                continue
            local_file = IMAGES_DIR / f"{slug}.jpg"
            local_path_in_json = f"images/{slug}.jpg"

            # Déjà téléchargé sur le disque ?
            if local_file.exists():
                print(f"  ⏩ {recto} (fichier local existe déjà : {local_path_in_json})")
                card["image_url"] = local_path_in_json
                stats["already"] += 1
                continue

            if DRY_RUN:
                print(f"  🧪 {recto} → téléchargerait images/{slug}.jpg")
                stats["ok"] += 1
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
                    print(f"  ⚠️  {recto} (aucun résultat Pixabay)")
                    stats["miss"] += 1
                    # Fallback : on laisse l'image_url vide → carte sans image
                    card["image_url"] = ""
                    continue

                # Télécharge l'image (largeImageURL = 1280px, plus grand que 640)
                img_url = hits[0].get("largeImageURL") or hits[0].get("webformatURL")
                if not img_url:
                    print(f"  ⚠️  {recto} (pas d'URL dans la réponse)")
                    stats["miss"] += 1
                    card["image_url"] = ""
                    continue

                # 🔑 LE FIX : télécharge immédiatement en local
                img_resp = requests.get(img_url, timeout=15)
                img_resp.raise_for_status()
                if len(img_resp.content) < 1024:
                    print(f"  ⚠️  {recto} (image trop petite, {len(img_resp.content)} o)")
                    stats["err"] += 1
                    continue

                local_file.write_bytes(img_resp.content)
                card["image_url"] = local_path_in_json
                size_kb = len(img_resp.content) / 1024
                print(f"  ✅ {recto} → {local_path_in_json} ({size_kb:.0f} Ko)")
                stats["ok"] += 1

            except Exception as e:
                print(f"  ❌ {recto} → {e}")
                stats["err"] += 1

            time.sleep(0.4)  # respecte le rate limit Pixabay

# --- Sauvegarde ---
with open(OUTPUT, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print()
print("═" * 50)
print(f"✅ JSON mis à jour : {OUTPUT}")
print(f"   images/         : {IMAGES_DIR.resolve()}")
print(f"   ok={stats['ok']}  already={stats['already']}  miss={stats['miss']}  err={stats['err']}  no_query={stats['no_query']}")
print("═" * 50)
