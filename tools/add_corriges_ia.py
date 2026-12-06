import json

JSON_FILE = "data/edito-c1.final-tree.json"

with open(JSON_FILE, encoding="utf-8") as f:
    data = json.load(f)

theme = data["themes"][0]

# Exemple : on ajoute des corrigés pour les questions ouvertes du Conteneur C (CO)
conteneurC = next(c for c in theme["parties"]["manuel"]["conteneurs"] if c["lettre"] == "C")
sectC = conteneurC["sections"][0]

# Dictionnaire de corrigés (id_question : texte_corrigé)
corriges = {
    1: "Le travail sur l'altérité est essentiel car il permet aux détenus de se reconnecter à l'autre, de sortir de l'isolement et de préparer leur réinsertion.",
    2: "La directrice raconte l'anecdote d'un détenu qui a pleuré en parlant de son enfance après avoir interagi avec un cheval.",
    4: "Le terme employé est 'déclic'.",
    8: "Les groupes sont constitués de 6 à 8 détenus, encadrés par des professionnels. Le but est de favoriser la parole et l'écoute.",
    9: "Selon elle, les crimes trouvent souvent leur origine dans des traumatismes de l'enfance ou un manque d'éducation.",
    10: "La 'clé' est la confiance en soi et la capacité à demander de l'aide."
}

for q in sectC["questions"]:
    num = q.get("numero")
    if num in corriges:
        q["corrige_ia"] = corriges[num]
        print(f"✅ Corrigé ajouté à la Q{num}")

with open(JSON_FILE, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
