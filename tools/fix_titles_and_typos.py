import json

JSON_FILE = "data/edito-c1.final-tree.json"

with open(JSON_FILE, encoding="utf-8") as f:
    data = json.load(f)

theme = data["themes"][0]
manuel = theme["parties"]["manuel"]

# 1. Correction des titres des conteneurs
titres = {
    "A": "A. Je verrai toujours vos visages",
    "B": "B. Vers un horizon d'apaisement",
    "C": "C. L'équithérapie en prison"
}
for c in manuel["conteneurs"]:
    if c["lettre"] in titres:
        c["titre"] = titres[c["lettre"]]
        print(f"✅ Titre Conteneur {c['lettre']} → {c['titre']}")

# 2. Correction des fautes de frappe (remplacement global dans tout le JSON)
remplacements = {
    "Violater": "Violer",
    "Juguer": "Juger",
    "plainte, plainte": "plainte",
    "Comprehension": "Compréhension",
    "comprehension": "compréhension",
}

def corriger_typos(obj):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if isinstance(v, str):
                for old, new in remplacements.items():
                    if old in v:
                        obj[k] = v.replace(old, new)
                        v = obj[k]  # Mettre à jour v pour les remplacements suivants
            else:
                corriger_typos(v)
    elif isinstance(obj, list):
        for item in obj:
            corriger_typos(item)

corriger_typos(data)
print("✅ Fautes de frappe corrigées.")

with open(JSON_FILE, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
