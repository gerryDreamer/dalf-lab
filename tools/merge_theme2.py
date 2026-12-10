import json
import shutil
from datetime import datetime

# Fichiers
JSON_MAIN = "data/edito-c1.final-tree.json"
JSON_THEME2 = "data/theme2_claude.json"

print("📂 Chargement du JSON principal (Thème 1)...")
with open(JSON_MAIN, encoding="utf-8") as f:
    data = json.load(f)

print(f"📂 Chargement du JSON du Thème 2 ({JSON_THEME2})...")
try:
    with open(JSON_THEME2, encoding="utf-8") as f:
        theme2 = json.load(f)
except FileNotFoundError:
    print(f"❌ Fichier introuvable : {JSON_THEME2}")
    exit(1)

# Vérification du thème
if theme2.get("theme") != 2:
    print("⚠️  Le JSON ne semble pas être le Thème 2. Vérifie le champ 'theme'.")
    exit(1)

# 1. Backup automatique avant modification
backup_name = f"{JSON_MAIN}.bak_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
shutil.copy(JSON_MAIN, backup_name)
print(f"💾 Backup créé : {backup_name}")

# 2. Supprimer l'ancien Thème 2 s'il existe (pour éviter les doublons)
themes_avant = len(data["themes"])
data["themes"] = [t for t in data["themes"] if t.get("theme") != 2]
if len(data["themes"]) < themes_avant:
    print("🗑️  Ancien Thème 2 supprimé.")

# 3. Ajouter le nouveau Thème 2
data["themes"].append(theme2)
data["themes"].sort(key=lambda t: t.get("theme", 0))  # tri par numéro de thème

print(f"✅ Thème 2 ajouté : {theme2.get('titre', 'Sans titre')}")
print(f"📊 Total de thèmes dans le fichier : {len(data['themes'])}")

# 4. Sauvegarder
with open(JSON_MAIN, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"✅ Fichier principal mis à jour : {JSON_MAIN}")
print("\n🎉 Fusion terminée avec succès !")
print("👉 Fais un Ctrl+Shift+R dans le navigateur pour voir le Thème 2.")
