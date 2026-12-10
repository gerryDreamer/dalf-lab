import json

JSON_FILE = "data/edito-c1.final-tree.json"

with open(JSON_FILE, encoding="utf-8") as f:
    data = json.load(f)

theme = data["themes"][0]
cahier = theme["parties"]["cahier"]

# On reconstruit la section grammaire
nouvelle_grammaire = {
    "type": "grammaire",
    "titre": "Grammaire - La voix passive",
    "notion": "La voix passive",
    "echauffement": "Observez les phrases suivantes : « Le juge a condamné l'accusé » et « L'accusé a été condamné par le juge ». Quelle est la différence ?",
    "fonctionnement": "La voix passive se forme avec l'auxiliaire « être » + participe passé. Elle met en avant l'action ou l'objet, plutôt que celui qui la commet.",
    "exercices_qcm": [
        {
            "texte": "Transformez à la voix passive : « Le comité a approuvé le projet. »",
            "choix": ["Le projet a été approuvé par le comité.", "Le projet est approuvé par le comité.", "Le projet était approuvé par le comité.", "Le projet sera approuvé par le comité."],
            "bonne": 0
        },
        {
            "texte": "Complétez : « Le suspect a été arrêté ___ la police. »",
            "choix": ["par", "de", "à", "pour"],
            "bonne": 0
        }
    ],
    "production_ecrite": {
        "consigne": "Rédigez un court paragraphe sur la réinsertion des anciens délinquants, en utilisant au moins deux fois la voix passive.",
        "questions": []
    }
}

# On remplace l'ancienne section grammaire
nouvelles_sections = []
for s in cahier["sections"]:
    if s.get("type") == "grammaire":
        print("🗑️  Ancienne grammaire supprimée.")
        continue
    nouvelles_sections.append(s)

# On ajoute la nouvelle grammaire (après le vocabulaire)
nouvelles_sections.insert(0, nouvelle_grammaire)
cahier["sections"] = nouvelles_sections

with open(JSON_FILE, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("✅ Grammaire reconstruite.")
