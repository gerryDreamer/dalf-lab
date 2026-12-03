import json
import pdfplumber

JSON_FILE = "data/edito-c1.final-tree.json"
PDF_PATH = "themes/T1.pdf"

# 1. Extraction du PDF (pages 15 à 19 environ selon l'audit)
print("📄 Extraction du PDF...")
texte_tribune = ""
with pdfplumber.open(PDF_PATH) as pdf:
    for page in pdf.pages:
        t = page.extract_text()
        if t and "Le Monde" in t and "tribune" in t.lower():
            texte_tribune += t + "\n\n"

if not texte_tribune:
    print("⚠️  Tribune non trouvée automatiquement. On va chercher manuellement.")
    # Fallback : on prend les pages 15 à 17 (approx)
    with pdfplumber.open(PDF_PATH) as pdf:
        for i in range(14, 17): # Index 0-based, donc pages 15, 16, 17
            if i < len(pdf.pages):
                texte_tribune += pdf.pages[i].extract_text() + "\n\n"

texte_tribune = texte_tribune.strip()
print(f"✅ Texte extrait ({len(texte_tribune)} caractères).")

# 2. Injection dans le Conteneur B
with open(JSON_FILE, encoding="utf-8") as f:
    data = json.load(f)

theme = data["themes"][0]
conteneurB = next(c for c in theme["parties"]["manuel"]["conteneurs"] if c["lettre"] == "B")

# Trouver la section de compréhension écrite
sectB = next(s for s in conteneurB["sections"] if s.get("type") == "comprehension_ecrite")
sectB["texte_lecture"] = texte_tribune

# Ajouter la question 5 manquante (UE uniformisé)
# On insère à l'index 4 (question 5)
q5 = {"numero": 5, "texte": "Au sein de l'Union européenne, le processus est uniformisé.", "type": "vrai_faux", "justification_requise": True}
sectB["questions"].insert(4, q5)

# Renuméroter les questions 6 à 10
for i, q in enumerate(sectB["questions"]):
    q["numero"] = i + 1

with open(JSON_FILE, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)

print("\n✅ Tribune injectée dans le Conteneur B + Q5 ajoutée.")
