#!/usr/bin/env python3
"""Re-télécharge des images ciblées (par mot-clé) pour remplacer les mauvaises."""
import json
import os
import re
import time
import unicodedata
import urllib.request
import urllib.parse
from pathlib import Path
from dotenv import load_dotenv
load_dotenv()

from image_references import IMAGE_REFS

ROOT = Path(__file__).parent.parent
IMAGES_DIR = ROOT / "images"
PIXABAY_KEY = os.getenv("PIXABAY_API_KEY", "").strip()
DELAY = 1.5

# 🎯 Liste des mots à RE-TÉLÉCHARGER (même si l'image existe déjà)
FORCE_REFETCH = [
    # (thème, mot exact dans le JSON)
    (1, "l'avocat"),         # 🥑 → 👔
    (1, "le juge"),          # 🌳 → ⚖️
    (1, "le procureur"),     # 🎬 → 👨‍⚖️
    (1, "la cellule"),       # 🧬 → 🔒
    (1, "le vol"),           # ✈️ → 💰
    (1, "la défense"),       # 🐘 → 👨‍⚖️
    (1, "le criminel"),
    (1, "le détenu"),
    (2, "la démocratie"),
    (2, "le populisme"),
    (2, "le référendum"),
    (2, "le suffrage"),
]

def slugify(text):
    text = unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode('utf-8')
    text = re.sub(r"[''\"«»]", "", text)
    text = re.sub(r"[^\w\s-]", "", text).strip().lower()
    return re.sub(r"[-\s]+", "-", text)[:60] or "image"

def search_pixabay(query):
    params = {"key": PIXABAY_KEY, "q": query, "image_type": "photo",
              "safesearch": "true", "per_page": 3, "lang": "en"}
    url = "https://pixabay.com/api/?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0",
        "Accept": "application/json", "Referer": "https://pixabay.com/",
    })
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            data = json.loads(r.read().decode())
        if not data.get("hits"):
            return None
        return data["hits"][0]["webformatURL"]
    except Exception as e:
        print(f"    ❌ {e}")
        return None

def download(url, path):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=20) as resp:
            path.write_bytes(resp.read())
        return True
    except Exception as e:
        print(f"    ❌ {e}")
        return False

def normalize(s):
    """Enlève accents, articles et ponctuation pour comparer."""
    if not s:
        return ""
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode('utf-8').lower()
    # Enlève les articles et prépositions au début
    s = re.sub(r"^(le |la |les |l'|un |une |des |d'|du |de la |de l')", "", s)
    # Enlève le pluriel simple (théocraties → théocratie)
    if s.endswith("s"):
        s = s[:-1]
    return s.strip()
    
def process_theme(theme_num, json_path, force_words):
    data = json.loads(json_path.read_text(encoding="utf-8"))
    themes = data["themes"] if "themes" in data else [data]
    theme = next((t for t in themes if t.get("theme") == theme_num), None)
    if not theme:
        return 0

    theme_dir = IMAGES_DIR / f"theme-{theme_num}"
    sections = list(theme.get("parties", {}).get("cahier", {}).get("sections", []))
    for c in theme.get("parties", {}).get("manuel", {}).get("conteneurs", []):
        sections.extend(c.get("sections", []))

    # Pré-normalisation de la liste des mots ciblés (si fournie)
    force_norm = [normalize(w) for w in force_words]

    fixed = 0
    for section in sections:
        for card in section.get("flashcards", []):
            recto = card.get("recto", "").strip()
            if not recto:
                continue

            # Si force_words est vide, on télécharge TOUTES les images manquantes
            # Sinon, on ne traite que les mots ciblés
            if force_words:
                recto_norm = normalize(recto)
                if recto_norm not in force_norm:
                    continue
            else:
                # En mode "tout télécharger", on ignore les images qui existent déjà
                current_url = card.get("image_url", "")
                if current_url and current_url != "images/placeholder.svg" and (ROOT / current_url).exists():
                    continue

            print(f"\n  🔄 Traitement : '{recto}'")

            # 1. Cherche la référence dans le dictionnaire (exact, puis normalisé)
            ref = IMAGE_REFS.get(recto.lower(), {})
            if not ref:
                for key in IMAGE_REFS:
                    if normalize(key) == normalize(recto):
                        ref = IMAGE_REFS[key]
                        break

            # 2. Construit les requêtes (de la + précise à la + simple)
            queries = []
            if ref.get("en"):
                queries.append(ref["en"])
                if ref.get("context"):
                    queries.append(f"{ref['en']} {ref['context']}")
            # Fallback : mot sans article, puis mot + concept
            queries.append(normalize(recto))
            queries.append(f"{normalize(recto)} concept")

            # 3. Teste les requêtes dans l'ordre
            success = False
            for q in queries:
                print(f"     → '{q}'")
                img_url = search_pixabay(q)
                if img_url:
                    filename = slugify(recto) + ".jpg"
                    filepath = theme_dir / filename
                    if download(img_url, filepath):
                        card["image_url"] = filepath.relative_to(ROOT).as_posix()
                        print(f"     ✅ {card['image_url']}")
                        fixed += 1
                        success = True
                        break
                time.sleep(DELAY)

            if not success:
                print(f"     ⚠️  Aucune image trouvée pour '{recto}'")

    json_path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    return fixed

if __name__ == "__main__":
    if not PIXABAY_KEY:
        print("❌ Clé API manquante")
        exit(1)

    # Séparer par thème pour les re-fetch ciblés
    t1_words = [w for t, w in FORCE_REFETCH if t == 1]
    t2_words = [w for t, w in FORCE_REFETCH if t == 2]

    print("=" * 50)
    
    # Thème 1 (re-fetch ciblé)
    f1 = process_theme(1, ROOT / "data" / "edito-c1.final-tree.json", t1_words)
    print(f"\n💾 Thème 1 : {f1} image(s) traitée(s)")

    # Thème 2 (re-fetch ciblé)
    f2 = process_theme(2, ROOT / "data" / "theme2.json", t2_words)
    print(f"\n💾 Thème 2 : {f2} image(s) traitée(s)")
    
    # Thème 3 (toutes les images manquantes)
    f3 = process_theme(3, ROOT / "data" / "theme3.json", [])
    print(f"\n💾 Thème 3 : {f3} image(s) téléchargée(s)")

    # Résumé final
    print(f"\n{'='*50}")
    print(f"✅ Total : {f1 + f2 + f3} image(s) traitée(s)")
    print(f"{'='*50}")
