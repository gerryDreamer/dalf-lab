#!/usr/bin/env python3
"""
normalize_images.py v3 — Normalise TOUS les noms d'images.

- Renomme les fichiers avec accents, espaces, apostrophes, .jpeg
  en slug ASCII propre + extension .jpg
- Ignore les fichiers cachés (.gitkeep, .DS_Store, ...) et non-images
- Met à jour data/edito-c1.final-tree.json
- Mode --dry-run pour voir sans rien toucher
- Rapport détaillé : renommées / déjà OK / conflits / références cassées
- Relie les image_url vides aux fichiers existants (si possible)

Usage :
    python3 tools/normalize_images.py --dry-run   # voir
    python3 tools/normalize_images.py             # appliquer
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

DRY_RUN = "--dry-run" in sys.argv
IMAGES_DIR = Path("images")
JSON_FILE = "data/edito-c1.final-tree.json"

# Extensions considérées comme images
IMG_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp", ".svg"}

def is_image_file(path: Path) -> bool:
    """Vrai si le fichier est une image (par extension), hors fichiers cachés."""
    if path.name.startswith("."):
        return False
    if not path.is_file():
        return False
    return path.suffix.lower() in IMG_EXTENSIONS

def slugify(name: str) -> str:
    stem = Path(name).stem
    stem = unicodedata.normalize("NFD", stem)
    stem = "".join(c for c in stem if unicodedata.category(c) != "Mn")
    
    # ✅ NOUVEAU : enlever les articles français en début
    stem_lower = stem.lower().strip()
    for prefix in ["le/la ", "l'", "le ", "la ", "les ", "un ", "une ", "des "]:
        if stem_lower.startswith(prefix):
            stem = stem[len(prefix):]
            break
    
    stem = re.sub(r"[^a-zA-Z0-9]+", "-", stem).strip("-").lower()
    return f"{stem}.jpg"
    
# ─── 1. Inventaire des images ──────────────────────────────────
print(f"📁 Dossier : {IMAGES_DIR.resolve()}")
print(f"📄 JSON    : {JSON_FILE}")
print(f"🧪 Dry-run : {DRY_RUN}")
print()

if not IMAGES_DIR.exists():
    print(f"❌ Dossier {IMAGES_DIR} introuvable")
    sys.exit(1)

all_files = sorted([f for f in IMAGES_DIR.iterdir() if f.is_file()])
image_files = [f for f in all_files if is_image_file(f)]
ignored = [f for f in all_files if not is_image_file(f)]

print(f"📊 {len(all_files)} fichiers dans images/")
print(f"   → {len(image_files)} images à traiter")
if ignored:
    print(f"   → {len(ignored)} fichiers ignorés (cachés/non-images) : {[f.name for f in ignored]}")
print()

# ─── 2. Calcul des renommages ──────────────────────────────────
renames = {}          # ancien_nom → nouveau_nom
already_ok = []       # fichiers déjà propres
conflicts = []        # collisions détectées

target_names = {}     # nouveau_nom → [anciens noms]
for f in image_files:
    new_name = slugify(f.name)
    if new_name == f.name:
        already_ok.append(f.name)
    else:
        target_names.setdefault(new_name, []).append(f.name)

for new_name, old_names in target_names.items():
    if len(old_names) > 1:
        conflicts.append((new_name, old_names))
    else:
        renames[old_names[0]] = new_name

# ─── 3. Rapport ────────────────────────────────────────────────
print(f"✅ Déjà propres : {len(already_ok)}")
for n in already_ok:
    print(f"   ⏩ {n}")

print(f"\n📝 À renommer : {len(renames)}")
for old, new in renames.items():
    print(f"   {old}  →  {new}")

if conflicts:
    print(f"\n❌ {len(conflicts)} conflit(s) détecté(s) — résoudre manuellement :")
    for new_name, old_names in conflicts:
        print(f"   {old_names} → tous vers {new_name}")
    sys.exit(1)

if not renames:
    print("\n✅ Aucun renommage nécessaire. Rien à faire côté fichiers.")
    # On continue quand même pour vérifier le JSON
    skip_rename = True
else:
    skip_rename = False

# ─── 4. Application des renommages ────────────────────────────
if not skip_rename:
    if DRY_RUN:
        print(f"\n🧪 DRY-RUN — aucun fichier touché. Relance sans --dry-run pour appliquer.")
    else:
        print(f"\n🚀 Application des renommages…")
        for old_name, new_name in renames.items():
            old_path = IMAGES_DIR / old_name
            new_path = IMAGES_DIR / new_name
            if new_path.exists():
                print(f"   ⚠️  {new_name} existe déjà, on supprime l'ancien {old_name}")
                old_path.unlink()
            else:
                old_path.rename(new_path)
                print(f"   ✅ {old_name} → {new_name}")

# ─── 5. Mise à jour du JSON ───────────────────────────────────
print(f"\n📄 Mise à jour de {JSON_FILE}…")
with open(JSON_FILE, encoding="utf-8") as fp:
    data = json.load(fp)

count_rename = 0
count_link = 0

def walk(obj):
    global count_rename, count_link
    if isinstance(obj, dict):
        # 5a. Renommer les références aux fichiers renommés
        if "image_url" in obj and isinstance(obj["image_url"], str) and obj["image_url"].startswith("images/"):
            old_name = obj["image_url"][len("images/"):]
            if old_name in renames:
                obj["image_url"] = f"images/{renames[old_name]}"
                count_rename += 1
        
        # 5b. Relier les image_url vides à un fichier existant (si recto connu)
        if "recto" in obj and obj.get("image_url", None) == "":
            recto = obj["recto"]
            candidate = IMAGES_DIR / f"{slugify(recto + '.jpg')}"
            if candidate.exists():
                obj["image_url"] = f"images/{candidate.name}"
                count_link += 1
                print(f"   🔗 {recto} → images/{candidate.name}")
        
        for v in obj.values():
            walk(v)
    elif isinstance(obj, list):
        for item in obj:
            walk(item)

walk(data)

if not DRY_RUN:
    with open(JSON_FILE, "w", encoding="utf-8") as fp:
        json.dump(data, fp, ensure_ascii=False, indent=2)
    print(f"   ✅ {count_rename} référence(s) renommée(s)")
    print(f"   ✅ {count_link} référence(s) reliée(s) (image_url vide → fichier existant)")
else:
    print(f"   🧪 DRY-RUN : {count_rename} renommage(s) + {count_link} lien(s) seraient appliqués")

# ─── 6. Vérification finale ───────────────────────────────────
print(f"\n🔍 Vérification finale…")
with open(JSON_FILE, encoding="utf-8") as fp:
    data_check = json.load(fp)

missing = []
total = 0
empty = 0

def check(obj):
    global total, empty
    if isinstance(obj, dict):
        if "image_url" in obj and isinstance(obj["image_url"], str):
            if obj["image_url"].startswith("images/"):
                total += 1
                path = Path(obj["image_url"])
                if not path.exists():
                    missing.append(obj["image_url"])
            elif obj["image_url"] == "":
                empty += 1
        for v in obj.values():
            check(v)
    elif isinstance(obj, list):
        for item in obj:
            check(item)

check(data_check)

print(f"   📊 {total} références vers images/ dans le JSON")
print(f"   📊 {empty} cartes avec image_url vide")
if missing:
    print(f"   ❌ {len(missing)} référence(s) cassée(s) :")
    for m in missing:
        print(f"      {m}")
    sys.exit(1)
else:
    print(f"   ✅ Toutes les références pointent vers des fichiers existants")

# ─── 7. Bilan ─────────────────────────────────────────────────
final_files = sorted([f for f in IMAGES_DIR.iterdir() if is_image_file(f)])
bad = [f.name for f in final_files if slugify(f.name) != f.name]
if bad:
    print(f"\n⚠️  {len(bad)} fichier(s) encore non conforme(s) : {bad}")
else:
    print(f"\n✅ {len(final_files)} images, toutes conformes (ASCII, .jpg)")

print("\n🎉 Terminé.")
