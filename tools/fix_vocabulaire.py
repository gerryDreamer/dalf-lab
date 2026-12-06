import json

JSON_FILE = "data/edito-c1.final-tree.json"

with open(JSON_FILE, encoding="utf-8") as f:
    data = json.load(f)

theme = data["themes"][0]
cahier = theme["parties"]["cahier"]

# On prépare les nouvelles listes de vocabulaire (basées sur l'audit)
# On garde les images des mots qui existaient déjà
anciennes_cartes = {}
for s in cahier["sections"]:
    if s.get("type") == "vocabulaire":
        for card in s.get("flashcards", []):
            anciennes_cartes[card["recto"].lower()] = card

nouvelles_sections_vocab = [
    {
        "type": "vocabulaire",
        "titre": "Les acteurs",
        "flashcards": [
            {"recto": "l'administration pénitentiaire", "verso": "Service de l'État chargé de la gestion des prisons.", "categorie": "Les acteurs"},
            {"recto": "l'auteur", "verso": "Personne qui a commis une infraction.", "categorie": "Les acteurs"},
            {"recto": "le criminel(le)", "verso": "Individu reconnu coupable d'un crime grave.", "categorie": "Les acteurs"},
            {"recto": "le délinquant(e)", "verso": "Personne qui a commis un délit.", "categorie": "Les acteurs"},
            {"recto": "la victime", "verso": "Personne qui subit les conséquences d'une infraction.", "categorie": "Les acteurs"},
            {"recto": "le malfaiteur", "verso": "Personne qui commet des actes illégaux.", "categorie": "Les acteurs"},
            {"recto": "le complice", "verso": "Personne qui aide à commettre une infraction.", "categorie": "Les acteurs"},
            {"recto": "le détenu", "verso": "Personne incarcérée.", "categorie": "Les acteurs"},
            {"recto": "l'enquêteur", "verso": "Officier de police qui conduit les investigations.", "categorie": "Les acteurs"},
            {"recto": "le greffier", "verso": "Fonctionnaire qui assiste le magistrat.", "categorie": "Les acteurs"},
            {"recto": "le juge", "verso": "Magistrat qui tranche les litiges.", "categorie": "Les acteurs"},
            {"recto": "les jurés", "verso": "Citoyens tirés au sort pour un procès.", "categorie": "Les acteurs"},
            {"recto": "le procureur", "verso": "Magistrat qui dirige l'action publique.", "categorie": "Les acteurs"},
            {"recto": "l'avocat", "verso": "Professionnel qui défend les parties.", "categorie": "Les acteurs"},
            {"recto": "le prévenu", "verso": "Personne renvoyée devant le tribunal.", "categorie": "Les acteurs"},
            {"recto": "le mis en examen", "verso": "Personne suspectée d'avoir commis une infraction.", "categorie": "Les acteurs"},
            {"recto": "le conseiller pénitentiaire d'insertion et de probation", "verso": "Professionnel qui suit les détenus.", "categorie": "Les acteurs"},
        ]
    },
    {
        "type": "vocabulaire",
        "titre": "Les faits",
        "flashcards": [
            {"recto": "attaquer", "verso": "Commettre une agression.", "categorie": "Les faits"},
            {"recto": "un attentat", "verso": "Action violente planifiée.", "categorie": "Les faits"},
            {"recto": "le blanchiment d'argent", "verso": "Dissimuler l'origine illicite de fonds.", "categorie": "Les faits"},
            {"recto": "braquer", "verso": "Vol à main armée.", "categorie": "Les faits"},
            {"recto": "la corruption", "verso": "Abus de pouvoir pour un avantage illégal.", "categorie": "Les faits"},
            {"recto": "enfreindre", "verso": "Violer une loi.", "categorie": "Les faits"},
            {"recto": "l'enlèvement", "verso": "Privation illégale de liberté.", "categorie": "Les faits"},
            {"recto": "l'escroquerie", "verso": "Manœuvre frauduleuse.", "categorie": "Les faits"},
            {"recto": "l'évasion fiscale", "verso": "Éviter illégalement le paiement d'impôts.", "categorie": "Les faits"},
            {"recto": "la fraude", "verso": "Tromperie pour un avantage.", "categorie": "Les faits"},
            {"recto": "le meurtre avec préméditation", "verso": "Homicide planifié.", "categorie": "Les faits"},
            {"recto": "la violence conjugale", "verso": "Violence au sein du couple.", "categorie": "Les faits"},
            {"recto": "le vol", "verso": "Déprédation d'un bien.", "categorie": "Les faits"},
            {"recto": "le viol", "verso": "Acte de violence sexuelle.", "categorie": "Les faits"},
            {"recto": "la contravention", "verso": "Infraction la moins grave.", "categorie": "Les faits"},
            {"recto": "le délit", "verso": "Infraction punie par la loi.", "categorie": "Les faits"},
            {"recto": "le crime", "verso": "Infraction la plus grave.", "categorie": "Les faits"},
        ]
    },
    {
        "type": "vocabulaire",
        "titre": "Les lieux",
        "flashcards": [
            {"recto": "le cabinet d'avocats", "verso": "Lieu où exercent les avocats.", "categorie": "Les lieux"},
            {"recto": "la cellule", "verso": "Pièce de prison.", "categorie": "Les lieux"},
            {"recto": "l'établissement pénitentiaire", "verso": "Lieu d'incarcération.", "categorie": "Les lieux"},
            {"recto": "la maison d'arrêt", "verso": "Établissement pour détention provisoire.", "categorie": "Les lieux"},
            {"recto": "le palais de justice", "verso": "Bâtiment des tribunaux.", "categorie": "Les lieux"},
            {"recto": "la salle d'audience", "verso": "Espace des débats.", "categorie": "Les lieux"},
            {"recto": "le tribunal administratif", "verso": "Juge les litiges avec l'administration.", "categorie": "Les lieux"},
            {"recto": "la cour d'appel", "verso": "Réexamine les décisions.", "categorie": "Les lieux"},
            {"recto": "la cour d'assises", "verso": "Juge les crimes.", "categorie": "Les lieux"},
            {"recto": "le tribunal correctionnel", "verso": "Juge les délits.", "categorie": "Les lieux"},
        ]
    },
    {
        "type": "vocabulaire",
        "titre": "La procédure pénale",
        "flashcards": [
            {"recto": "accorder", "verso": "Octroyer une mesure.", "categorie": "La procédure pénale"},
            {"recto": "un aménagement de peine", "verso": "Mesure pour adapter la peine.", "categorie": "La procédure pénale"},
            {"recto": "délibérer", "verso": "Réfléchir avant de rendre un verdict.", "categorie": "La procédure pénale"},
            {"recto": "déposer", "verso": "Soumettre un document officiel.", "categorie": "La procédure pénale"},
            {"recto": "être acquitté(e)", "verso": "Être déclaré non coupable.", "categorie": "La procédure pénale"},
            {"recto": "être condamné(e)", "verso": "Être déclaré coupable.", "categorie": "La procédure pénale"},
            {"recto": "la présomption d'innocence", "verso": "Principe fondamental du droit.", "categorie": "La procédure pénale"},
            {"recto": "la garde à vue", "verso": "Rétention par la police.", "categorie": "La procédure pénale"},
            {"recto": "la mise en examen", "verso": "Statut d'un suspect.", "categorie": "La procédure pénale"},
            {"recto": "la perquisition", "verso": "Fouille d'un lieu par la police.", "categorie": "La procédure pénale"},
            {"recto": "le réquisitoire", "verso": "Discours du procureur.", "categorie": "La procédure pénale"},
            {"recto": "plaider", "verso": "Défendre une cause devant un tribunal.", "categorie": "La procédure pénale"},
            {"recto": "relaxer", "verso": "Libérer un prévenu.", "categorie": "La procédure pénale"},
            {"recto": "la preuve", "verso": "Élément qui démontre un fait.", "categorie": "La procédure pénale"},
        ]
    },
    {
        "type": "vocabulaire",
        "titre": "Les effets",
        "flashcards": [
            {"recto": "l'apaisement", "verso": "Atténuation des tensions.", "categorie": "Les effets"},
            {"recto": "la médiation restaurative", "verso": "Mode de résolution des conflits.", "categorie": "Les effets"},
            {"recto": "obtenir réparation", "verso": "Recevoir un dédommagement.", "categorie": "Les effets"},
            {"recto": "reconnaître ses actes", "verso": "Admettre sa culpabilité.", "categorie": "Les effets"},
            {"recto": "la réinsertion", "verso": "Retour dans la société.", "categorie": "Les effets"},
            {"recto": "prévenir la récidive", "verso": "Empêcher de nouveaux crimes.", "categorie": "Les effets"},
        ]
    },
    {
        "type": "vocabulaire",
        "titre": "Les expressions",
        "flashcards": [
            {"recto": "juge et partie", "verso": "Être à la fois juge et accusé.", "categorie": "Expressions"},
            {"recto": "ténor du barreau", "verso": "Avocat célèbre et éloquent.", "categorie": "Expressions"},
            {"recto": "effets de manche", "verso": "Gestes théâtraux.", "categorie": "Expressions"},
            {"recto": "avocat du diable", "verso": "Défendre une opinion contraire.", "categorie": "Expressions"},
        ]
    }
]

# On remplace les anciennes sections de vocabulaire par les nouvelles
nouvelles_sections = []
for s in cahier["sections"]:
    if s.get("type") != "vocabulaire":
        nouvelles_sections.append(s)

cahier["sections"] = nouvelles_sections_vocab + nouvelles_sections

# On essaie de récupérer les images des anciennes cartes (si le mot existe toujours)
total_images = 0
for s in cahier["sections"]:
    if s.get("type") == "vocabulaire":
        for card in s["flashcards"]:
            mot = card["recto"].lower()
            if mot in anciennes_cartes and "image_url" in anciennes_cartes[mot]:
                card["image_url"] = anciennes_cartes[mot]["image_url"]
                total_images += 1

with open(JSON_FILE, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print(f"✅ Vocabulaire reconstruit. {len(nouvelles_sections_vocab)} sections, {total_images} images conservées.")
