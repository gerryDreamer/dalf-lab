import json
import shutil
from datetime import datetime

JSON_FILE = "data/theme2.json"

# Backup
backup = f"{JSON_FILE}.bak_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
shutil.copy(JSON_FILE, backup)
print(f"💾 Backup : {backup}")

with open(JSON_FILE, encoding="utf-8") as f:
    data = json.load(f)

# Ajouter l'audio à la section "a_batons_rompus" du cahier
cahier = data["parties"]["cahier"]
for section in cahier.get("sections", []):
    if section.get("type") == "a_batons_rompus":
        section["audio"] = "editoc1_piste_07.mp3"
        print(f"✅ Audio ajouté à '{section.get('titre')}' : editoc1_piste_07.mp3")

with open(JSON_FILE, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("✅ JSON mis à jour.")
