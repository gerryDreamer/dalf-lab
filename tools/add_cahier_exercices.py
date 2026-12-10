import json

JSON_FILE = "data/edito-c1.final-tree.json"

with open(JSON_FILE, encoding="utf-8") as f:
    data = json.load(f)

theme = data["themes"][0]
cahier = theme["parties"]["cahier"]

# On crée une nouvelle section qui regroupe les exercices réels du livre
exercices_livre = {
    "type": "exercices_livre",
    "titre": "Exercices officiels du livre",
    "description": "Les exercices 1 à 15 du manuel (vocabulaire, grammaire, résumé).",
    "exercices": [
        {"id": 1, "type": "vocabulaire", "consigne": "Associez les mots aux définitions (Acteurs)."},
        {"id": 2, "type": "vocabulaire", "consigne": "Complétez les phrases avec les mots des Faits."},
        {"id": 3, "type": "vocabulaire", "consigne": "Classez les Lieux selon leur fonction."},
        {"id": 4, "type": "vocabulaire", "consigne": "Reliez la procédure pénale à ses étapes."},
        {"id": 5, "type": "vocabulaire", "consigne": "Trouvez les intrus dans les listes."},
        {"id": 6, "type": "grammaire", "consigne": "Transformez à la voix passive."},
        {"id": 7, "type": "grammaire", "consigne": "Complétez avec 'par' ou 'de'."},
        {"id": 8, "type": "grammaire", "consigne": "Accordez les participes passés."},
        {"id": 9, "type": "grammaire", "consigne": "Réécrivez les phrases à la forme impersonnelle."},
        {"id": 10, "type": "production_ecrite", "consigne": "Rédigez un texte sur l'équithérapie."},
        {"id": 11, "type": "a_batons_rompus", "consigne": "Tableau intonation, non-verbal, intentions (avec vidéo)."},
        {"id": 12, "type": "resume", "consigne": "Résumez la tribune en 233 mots."},
        {"id": 13, "type": "resume", "consigne": "Vérifiez votre résumé (un quart de la tribune)."},
        {"id": 14, "type": "resume", "consigne": "Comparez avec le résumé d'un camarade."},
        {"id": 15, "type": "resume", "consigne": "Auto-évaluation du résumé."}
    ]
}

# On l'ajoute à la fin du Cahier
cahier["sections"].append(exercices_livre)

with open(JSON_FILE, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("✅ Section 'Exercices officiels du livre' ajoutée au Cahier.")
