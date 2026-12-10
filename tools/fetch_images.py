#!/usr/bin/env python3
"""
Télécharge les images manquantes depuis Pixabay en utilisant :
- le mot français (référence)
- sa traduction anglaise (pour la recherche)
- un contexte (pour éviter les faux-amis)
"""
import json
import os
import re
import time
import unicodedata
import urllib.request
import urllib.parse
from pathlib import Path

# ✅ NOUVEAU : chargement du .env
from dotenv import load_dotenv
load_dotenv()

from image_references import IMAGE_REFS

ROOT = Path(__file__).parent.parent
IMAGES_DIR = ROOT / "images"
DELAY = 1.0

# ✅ Récupération depuis .env
PIXABAY_KEY = os.getenv("PIXABAY_API_KEY", "").strip()

# ⚠️ METS TA CLÉ API ICI (ou via variable d'env)
#PIXABAY_KEY = os.environ.get("PIXABAY_API_KEY", "TA_CLE_ICI")

def slugify(text):
    text = unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode('utf-8')
    text = re.sub(r"[''\"«»]", "", text)
    text = re.sub(r"[^\w\s-]", "", text).strip().lower()
    return re.sub(r"[-\s]+", "-", text)[:60] or "image"

def search_pixabay(query, num=5):
    """Cherche sur Pixabay et retourne l'URL de la meilleure image."""
    params = {
        "key": PIXABAY_KEY,
        "q": query,
        "image_type": "photo",
        "safesearch": "true",
        "per_page": num,
        "lang": "en",
    }
    url = "https://pixabay.com/api/?" + urllib.parse.urlencode(params)
    
    # ✅ AJOUT : Headers avec un User-Agent de navigateur
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "application/json",
        "Referer": "https://pixabay.com/",
    })
    
    try:
        # On utilise req au lieu de l'url directement
        with urllib.request.urlopen(req, timeout=15) as r:
            data = json.loads(r.read().decode())
    except Exception as e:
        print(f"    ❌ API error: {e}")
        return None
    if not data.get("hits"):
        return None
    return data["hits"][0]["webformatURL"]

def build_queries(word_fr):
    """Construit les requêtes de recherche (de la + précise à la + simple)."""
    ref = IMAGE_REFS.get(word_fr.lower(), {})
    queries = []
    if ref.get("en"):
        # 1. Requête complète : "lawyer attorney suit briefcase"
        queries.append(ref["en"])
        # 2. Requête + contexte
        if ref.get("context"):
            queries.append(f"{ref['en']} {ref['context']}")
        # 3. Juste le mot anglais principal
        queries.append(ref["en"].split()[0])
    # 4. Fallback : mot français + "concept"
    queries.append(f"{word_fr} concept")
    return queries

def download_image(url, filepath):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 DALF-Lab"})
        with urllib.request.urlopen(req, timeout=20) as resp:
            filepath.write_bytes(resp.read())
        return True
    except Exception as e:
        print(f"    ❌ Download error: {e}")
        return False

def process_theme(theme_num, json_path):
    print(f"\n📂 Thème {theme_num} — {json_path.name}")
    data = json.loads(json_path.read_text(encoding="utf-8"))
    themes = data["themes"] if "themes" in data else [data]
    theme = next((t for t in themes if t.get("theme") == theme_num), None)
    if not theme:
        print(f"  ⚠️  Thème {theme_num} introuvable")
        return 0, 0

    theme_dir = IMAGES_DIR / f"theme-{theme_num}"
    theme_dir.mkdir(parents=True, exist_ok=True)

    sections = list(theme.get("parties", {}).get("cahier", {}).get("sections", []))
    for c in theme.get("parties", {}).get("manuel", {}).get("conteneurs", []):
        sections.extend(c.get("sections", []))

    fixed, total = 0, 0
    for section in sections:
        for card in section.get("flashcards", []):
            total += 1
            url = card.get("image_url", "")
            # Skip si image existe déjà
            if url and url != "images/placeholder.svg" and (ROOT / url).exists():
                continue

            recto = card.get("recto", "").strip()
            if not recto:
                continue

            print(f"\n  🔍 '{recto}'")
            filename = slugify(recto) + ".jpg"
            filepath = theme_dir / filename

            success = False
            for q in build_queries(recto):
                print(f"     → Requête : '{q}'")
                img_url = search_pixabay(q)
                if img_url and download_image(img_url, filepath):
                    rel = filepath.relative_to(ROOT).as_posix()
                    card["image_url"] = rel
                    fixed += 1
                    success = True
                    print(f"     ✅ {rel}")
                    break
                time.sleep(DELAY)

            if not success:
                print(f"     ⚠️  Aucune image trouvée")
                card["image_url"] = "images/placeholder.svg"

    json_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n  💾 {json_path.name} — {fixed} image(s) téléchargée(s) sur {total}")
    return fixed, total


if __name__ == "__main__":
    if not PIXABAY_KEY:
        print("❌ Définis PIXABAY_API_KEY avant de lancer :")
        print("   export PIXABAY_API_KEY='ta_cle_pixabay'")
        print("   python3 tools/fetch-images-v2.py")
        exit(1)

    total_fixed = 0
    # Thème 1
    f1, _ = process_theme(1, ROOT / "data" / "edito-c1.final-tree.json")
    total_fixed += f1
    # Thème 2
    f2, _ = process_theme(2, ROOT / "data" / "theme2.json")
    total_fixed += f2
    # Thème 3 (AJOUT)
    f3, _ = process_theme(3, ROOT / "data" / "theme3.json")
    total_fixed += f3

    print(f"\n{'='*50}\n✅ {total_fixed} image(s) re-générée(s)\n{'='*50}")
