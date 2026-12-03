import json
import os
import time
from pathlib import Path
import pdfplumber
from google import genai

# --- Chargement .env ---
ENV = {}
if Path(".env").exists():
    with open(".env", encoding="utf-8") as f:
        for line in f:
            if "=" in line and not line.strip().startswith("#"):
                k, v = line.strip().split("=", 1)
                ENV[k.strip()] = v.strip().strip('"').strip("'")

GEMINI_API_KEY = ENV.get("GEMINI_API_KEY") or ENV.get("GOOGLE_API_KEY")
if not GEMINI_API_KEY:
    print("❌ Ajoute GEMINI_API_KEY dans .env")
    raise SystemExit(1)

client = genai.Client(api_key=GEMINI_API_KEY)

PDF_PATH = "themes/T1.pdf"
JSON_PATH = "data/edito-c1.final-tree.json"
OUTPUT = "themes/T1_audit_rapport.md"

# 1. Extraction du texte du PDF
print(f"📄 Extraction du texte de {PDF_PATH}...")
texte_complet = ""
with pdfplumber.open(PDF_PATH) as pdf:
    for i, page in enumerate(pdf.pages):
        t = page.extract_text()
        if t:
            texte_complet += f"\n--- PAGE {i+1} ---\n{t}\n"

print(f"✅ {len(texte_complet)} caractères extraits.")
texte_complet = texte_complet[:30000] # On limite pour ne pas dépasser la fenêtre du modèle

# 2. Chargement du JSON existant
with open(JSON_PATH, encoding="utf-8") as f:
    data = json.load(f)
theme1 = data["themes"][0]
json_theme1 = json.dumps(theme1, ensure_ascii=False, indent=2)

# 3. Préparation du prompt
prompt = """
Tu es un expert en ingénierie pédagogique et en contrôle qualité pour le DALF C1.
Je te fournis deux sources d'information sur le Thème 1 (La Justice) :
1. Le texte brut extrait du PDF officiel.
2. Notre structure JSON actuelle (qui alimente l'application).

Ta mission : Comparer les deux et trouver TOUS les écarts (ce qui manque, ce qui est en trop, ou ce qui est mal placé dans notre JSON).

--- DEBUT TEXTE PDF ---
""" + texte_complet + """
--- FIN TEXTE PDF ---

--- DEBUT JSON ACTUEL ---
""" + json_theme1 + """
--- FIN JSON ACTUEL ---

Consignes d'analyse :
- Vérifie les Conteneurs du Manuel (A, B, C) : sont-ils tous présents ? Ont-ils les bonnes sections (CO, CE, PO) ?
- Vérifie les questions : y a-t-il des questions dans le PDF qui manquent dans le JSON ?
- Vérifie le Cahier : les sections (Vocabulaire, Grammaire, etc.) correspondent-elles au PDF ?
- Vérifie les médias : les associations audio/vidéo sont-elles logiques par rapport au PDF ?

Format de réponse attendu (en Markdown) :
### 🔴 Écarts critiques (à corriger absolument)
- [Lister ici les sections manquantes ou les erreurs majeures, ex: "Le Conteneur C n'a pas de section..."]

### 🟡 Écarts mineurs (à améliorer)
- [Lister ici les questions manquantes, les titres différents, etc.]

### ✅ Ce qui est correct
- [Lister ici ce qui est parfaitement aligné]

### 💡 Recommandations pour le mapping
- [Comment corriger notre JSON étape par étape]
"""

# 4. Appel avec retry automatique et modèles de secours
modeles = ["gemini-2.5-flash", "gemini-1.5-pro", "gemini-1.5-flash"]
rapport_final = None

for modele in modeles:
    for essai in range(3):
        try:
            print(f"🧠 Analyse avec {modele} (tentative {essai+1}/3)...")
            response = client.models.generate_content(
                model=modele,
                contents=prompt
            )
            rapport_final = response.text.strip()
            print(f"✅ Succès avec {modele} !")
            break
        except Exception as e:
            print(f"⚠️  Échec avec {modele} : {str(e)[:100]}")
            if essai < 2:
                print("⏳ Attente de 5 secondes avant de réessayer...")
                time.sleep(5)
    if rapport_final:
        break

# 5. Sauvegarde
if rapport_final:
    with open(OUTPUT, "w", encoding="utf-8") as f:
        f.write(rapport_final)
    
    print("\n" + "="*50)
    print("📊 RÉSULTAT DE L'AUDIT :")
    print("="*50 + "\n")
    print(rapport_final)
    print(f"\n✅ Rapport sauvegardé dans {OUTPUT}")
else:
    print("❌ Tous les modèles ont échoué. Réessaie plus tard.")
