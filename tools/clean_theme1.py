import json

JSON_FILE = "data/edito-c1.final-tree.json"

with open(JSON_FILE, encoding="utf-8") as f:
    data = json.load(f)

theme = data["themes"][0]

# 1. Nettoyage du Cahier (on supprime le quiz et le débat inventés)
cahier = theme["parties"]["cahier"]
sections = cahier["sections"]
nouvelles_sections = []

for s in sections:
    if s.get("type") == "quiz_revision" or s.get("titre") == "Production orale - Débat":
        print(f"🗑️  Supprimé : {s.get('titre')} (type: {s.get('type')})")
        continue
    nouvelles_sections.append(s)
cahier["sections"] = nouvelles_sections

# 2. Correction du Conteneur C (les 10 questions de CO)
conteneurC = next(c for c in theme["parties"]["manuel"]["conteneurs"] if c["lettre"] == "C")
sectC = conteneurC["sections"][0]

# On remplace les 6 questions par les 10 questions exactes du PDF (selon l'audit)
sectC["questions"] = [
    {"numero": 1, "texte": "Selon Christine Charbonnier, pourquoi le travail sur l'altérité est essentiel pour des personnes effectuant de longues peines ?", "type": "tache_ouverte"},
    {"numero": 2, "texte": "Quelle anecdote révélatrice la directrice de prison raconte-t-elle ?", "type": "tache_ouverte"},
    {"numero": 3, "texte": "« Panser un cheval » signifie…", "type": "qcm", "choix": ["a. le nettoyer.", "b. monter dessus.", "c. le caresser."], "bonne": 0},
    {"numero": 4, "texte": "Quel terme le présentateur emploie-t-il pour parler du moment où une réaction se déclenche ?", "type": "tache_ouverte"},
    {"numero": 5, "texte": "La chercheuse souhaitait comprendre pour quelles raisons cette journée d'activités poussait les détenus à s'investir.", "type": "vrai_faux", "justification_requise": True},
    {"numero": 6, "texte": "Comment les détenus réagissent-ils face à cette activité ?", "type": "qcm", "choix": ["a. s'interroger sur leurs émotions et s'entraider", "b. se remettre en question et envisager une thérapie", "c. témoigner de leur parcours"], "bonne": 0},
    {"numero": 7, "texte": "La directrice a pu observer une transformation des rapports entre détenus.", "type": "vrai_faux", "justification_requise": True},
    {"numero": 8, "texte": "Comment se constituent les groupes et quel est leur but ?", "type": "tache_ouverte"},
    {"numero": 9, "texte": "Selon la directrice, quelle est l'origine des crimes commis par les détenus ?", "type": "tache_ouverte"},
    {"numero": 10, "texte": "Quelle est la « clé » pour l'avenir selon la directrice ?", "type": "tache_ouverte"}
]

# Ajout de la production écrite manquante (Q12)
conteneurC["sections"].append({
    "type": "production_ecrite",
    "titre": "Production écrite - Essai argumenté",
    "consigne": "La médiation animale n'a pas sa place en prison. Rédigez un essai argumenté de 250 mots pour défendre ou réfuter cette idée.",
    "questions": []
})

with open(JSON_FILE, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("\n✅ Nettoyage terminé. Conteneur C corrigé avec 10 questions + 1 PE.")
