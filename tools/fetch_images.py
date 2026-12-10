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

# ✅ chargement du .env
from dotenv import load_dotenv
load_dotenv()

from image_references import IMAGE_REFS

ROOT = Path(__file__).parent.parent
IMAGES_DIR = ROOT / "images"
DELAY = 1.0

# ✅ Récupération depuis .env
PIXABAY_KEY = os.getenv("PIXABAY_API_KEY", "").strip()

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
    
    # ✅ Headers avec un User-Agent de navigateur
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "application/json",
        "Referer": "https://pixabay.com/",
    })
    
    try:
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
    # 1. Nettoyer le mot : enlever les parenthèses, les genres, tout ce qui suit " : " ou " / "
    import re
    clean_word = word_fr.lower()
    # Enlever les parenthèses et leur contenu
    clean_word = re.sub(r'\([^)]*\)', '', clean_word).strip()
    # Enlever les genres "f." "m." etc.
    clean_word = re.sub(r'\b[fm]\.\s*', '', clean_word)
    # Prendre seulement la partie avant " : " ou " / "
    clean_word = clean_word.split(' : ')[0].split(' / ')[0].strip()
    
    # 2. Chercher dans le dictionnaire
    # D'abord la version exacte (nettoyée), puis la version originale
    ref = IMAGE_REFS.get(clean_word, {})
    if not ref:
        ref = IMAGE_REFS.get(word_fr.lower(), {})
    # Si toujours rien, essayer une correspondance partielle
    if not ref:
        for key in IMAGE_REFS:
            if key in clean_word or clean_word in key:
                ref = IMAGE_REFS[key]
                break
    
    queries = []
    if ref.get("en"):
        queries.append(ref["en"])
        if ref.get("context"):
            queries.append(f"{ref['en']} {ref['context']}")
        queries.append(ref["en"].split()[0])
    # Fallback : utiliser le mot nettoyé (sans parenthèses)
    queries.append(clean_word)
    queries.append(f"{clean_word} concept")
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
    if not json_path.exists():
        print(f"  ⚠️  Fichier introuvable : {json_path}")
        return 0, 0

    data = json.loads(json_path.read_text(encoding="utf-8"))
    themes = data["themes"] if "themes" in data else [data]
    theme = next((t for t in themes if t.get("theme") == theme_num), None)
    if not theme:
        print(f"  ⚠️  Thème {theme_num} introuvable dans le JSON")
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

    # --- Thème 1 ---
    f1, _ = process_theme(1, ROOT / "data" / "edito-c1.final-tree.json")
    print(f"\n💾 Thème 1 : {f1} image(s) traitée(s)")

    # --- Thème 2 ---
    f2, _ = process_theme(2, ROOT / "data" / "theme2.json")
    print(f"\n💾 Thème 2 : {f2} image(s) traitée(s)")

    # --- Thème 3 ---
    f3, _ = process_theme(3, ROOT / "data" / "theme3.json")
    print(f"\n💾 Thème 3 : {f3} image(s) traitée(s)")

    # --- Thème 4 (NOUVEAU) ---
    f4, _ = process_theme(4, ROOT / "data" / "theme4.json")
    print(f"\n💾 Thème 4 : {f4} image(s) traitée(s)")

    # --- Résumé final ---
    total = f1 + f2 + f3 + f4
    print(f"\n{'='*50}")
    print(f"✅ Total : {total} image(s) traitée(s)")
    print(f"   Thème 1 : {f1}")
    print(f"   Thème 2 : {f2}")
    print(f"   Thème 3 : {f3}")
    print(f"   Thème 4 : {f4}")
    print(f"{'='*50}")
