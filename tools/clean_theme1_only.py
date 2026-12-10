import json
import shutil
from datetime import datetime

JSON_MAIN = "data/edito-c1.final-tree.json"

# Backup
backup_name = f"{JSON_MAIN}.bak_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
shutil.copy(JSON_MAIN, backup_name)
print(f"💾 Backup créé : {backup_name}")

# Charger
with open(JSON_MAIN, encoding="utf-8") as f:
    data = json.load(f)

# Ne garder que le Thème 1
data["themes"] = [t for t in data["themes"] if t.get("theme") == 1]

print(f"✅ Thème 1 conservé : {data['themes'][0]['titre']}")

# Sauvegarder
with open(JSON_MAIN, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"✅ {JSON_MAIN} contient maintenant uniquement le Thème 1.")
