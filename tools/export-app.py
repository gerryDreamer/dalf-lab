#!/usr/bin/env python3
"""Crée une archive ZIP complète de l'application pour la transférer."""
import zipfile
from pathlib import Path

ROOT = Path(__file__).parent.parent
OUTPUT_ZIP = ROOT / "dalf-lab_backup.zip"

# Dossiers et fichiers à inclure
INCLUDE_DIRS = ["images", "audios", "data"]
INCLUDE_FILES = [
    "index.html", "app.js", "app.css", "db.js", "sw.js",
    "manifest.json", "requirements.txt"
]

def main():
    print(f"📦 Création de l'archive : {OUTPUT_ZIP.name}")

    with zipfile.ZipFile(OUTPUT_ZIP, 'w', zipfile.ZIP_DEFLATED) as zipf:
        # 1. Ajouter les dossiers
        for d in INCLUDE_DIRS:
            dir_path = ROOT / d
            if not dir_path.exists():
                print(f"  ⚠️  Dossier introuvable : {d}")
                continue
            print(f"  📂 Ajout du dossier : {d}/")
            for file_path in dir_path.rglob("*"):
                if file_path.is_file():
                    zipf.write(file_path, file_path.relative_to(ROOT))

        # 2. Ajouter les fichiers à la racine
        for f in INCLUDE_FILES:
            file_path = ROOT / f
            if file_path.exists():
                print(f"  📄 Ajout du fichier : {f}")
                zipf.write(file_path, f)
            else:
                print(f"  ⚠️  Fichier introuvable : {f}")

    size_mb = OUTPUT_ZIP.stat().st_size / (1024 * 1024)
    print(f"\n✅ Archive créée avec succès !")
    print(f"   Fichier : {OUTPUT_ZIP}")
    print(f"   Taille  : {size_mb:.2f} Mo")

if __name__ == "__main__":
    main()
