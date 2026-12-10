## Session du 6 décembre 2026 (suite)

### 🎯 Objectif de la session
Finaliser le Thème 1 (titres, vocabulaire, grammaire) et implémenter le système multi-profils + Dashboard + Export/Import.

---

## 1. Finalisation du Thème 1 (98%)

### Corrections appliquées
- **Titres** : "A. Je verrai toujours vos visages", "B. Vers un horizon d'apaisement", "C. L'équithérapie en prison".
- **Fautes** : "Violater" → "Violer", "Juguer" → "Juger", "plainte, plainte" → "plainte".
- **Vocabulaire** : 6 sections reconstruites (5 thématiques + Expressions), intrus retirés, manquants ajoutés.
- **Grammaire** : reconstruite (voix passive, échauffement, tableau, PE).
- **Images** : 23 nouvelles téléchargées, 42 conservées. Total 83 images.

### Scripts créés
- `tools/fix_titles_and_typos.py` : corrige les titres et fautes.
- `tools/fix_vocabulaire.py` : reconstruit les 6 sections de vocabulaire.
- `tools/fix_grammaire.py` : reconstruit la grammaire.
- `tools/fetch_missing_images.py` : télécharge uniquement les images manquantes.

### Résultat
- Thème 1 à 98% aligné avec le PDF officiel.
- 3 cartes sans image (malfaiteur, réquisitoire, réinsertion — mots abstraits).

---

## 2. Système multi-profils (IndexedDB)

### Architecture
- `db.js` : base IndexedDB avec 2 tables (`users`, `answers`).
- `app.js` : gestion de `CURRENT_USER`, écran de sélection, dashboard.

### Fonctionnalités
- **Création de profil** : modal avec nom, sauvegarde dans IndexedDB.
- **Sélection de profil** : écran "Qui apprend aujourd'hui ?" au démarrage.
- **Sauvegarde automatique** : XP et progression sauvegardés à chaque fin de leçon.
- **Bouton "Profil"** : retour à l'écran de sélection.

### Dashboard
- Carte XP total.
- Carte QCM répondus (comptage réel via `answers`).
- Carte Taux de réussite (calculé uniquement sur les QCM).
- Barres de progression par thème (sections complétées / total).

---

## 3. Export / Import JSON

### Fonctionnalités
- **Export** : bouton "💾 Exporter" → télécharge un fichier `.json` avec le profil et toutes les réponses.
- **Import** : bouton "📂 Importer" → restaure un profil depuis un fichier `.json`.

### Format du fichier exporté
```json
{
  "user": {
    "id": "user_XXX",
    "name": "Baba",
    "xp": 20,
    "completed": { "T1-cahier-5": true },
    "createdAt": "2026-12-06T18:43:25.959Z"
  },
  "answers": [
    { "lessonId": "T1-A-0", "questionIndex": 0, "isCorrect": true, ... }
  ]
}

# Journal de bord — DALF Lab

## Session du 3 décembre 2026

### 🎯 Objectif de la session
Corriger les 3 bugs connus du Thème 1 (flashcards, texte_lecture, audio) 
et reconstruire le Thème 1 en alignement avec le PDF officiel.

---

## 1. Bug #1 — Flashcards sans images ✅ RÉSOLU

### Symptôme
Les flashcards s'affichaient sans visuel. L'utilisateur pensait que 
la fonction `renderFlashcards` était cassée.

### Diagnostic (via console navigateur)
- 60 flashcards dans le JSON, 54 avec `image_url`
- Les URLs Pixabay (`webformatURL`) étaient **temporaires** et **expirées**
  → HTTP 400 → `onerror="this.style.display='none'"` → images cachées
- La flashcard s'affichait bien, mais sans image

### Solution
1. Réécriture de `tools/fetch_images.py` (v2) :
   - Télécharge les images **localement** dans `images/`
   - Stocke le **chemin local** dans le JSON (au lieu de l'URL temporaire)
   - Mode `--dry-run` + slugify + rate limit + gestion erreurs réseau
2. Script `tools/normalize_images.py` (v3) :
   - Normalise les noms de fichiers (ASCII, .jpg)
   - Ignore `.gitkeep` et fichiers non-images
   - Relie automatiquement les `image_url` vides aux fichiers existants

### Résultat
- 60/60 flashcards avec image locale
- 13 Mo d'images versionnées dans Git
- PWA fonctionne **hors ligne** (images en cache local)

### Commits
- `1b3c5e4 fix(images): télécharge les images Pixabay en local (fixes #1)`
- `36ef39b chore(images): ajoute les 60 images locales (PWA offline)`
- `401c145 chore: décommente les images dans .gitignore + maj CHANGELOG`

---

## 2. Bug #2 — `texte_lecture` non affiché ✅ DÉJÀ CORRIGÉ

### Symptôme
Le texte de compréhension écrite n'apparaissait pas au-dessus des questions.

### Diagnostic
Le correctif (`if (currentLesson.texte_lecture && ...)`) était **déjà 
présent** dans `app.js`. Le bug venait d'un cache navigateur / ancienne 
version du code.

### Solution
Aucune — vérification que le correctif était bien en place + hard reload.

---

## 3. Bug #3 — Audio manquant ✅ RÉSOLU

### Symptôme
Aucun audio associé aux sections de compréhension orale.

### Diagnostic
- 46 fichiers `.mp3` présents dans `audios/`
- **Aucun** champ `audio` dans le JSON → `renderQuestion` ne pouvait 
  rien afficher

### Identification des pistes (par écoute manuelle)
| Piste | Contenu |
|---|---|
| `piste_01` | Bande-annonce du film "Je verrai toujours vos visages" |
| `piste_02` | L'équithérapie en prison (Christine Charbonnier) |
| `piste_03` à `piste_06` | Thème 2 (référendum, populisme, jeunes, élections) |
| `mediation_1`, `mediation_2` | Autres thèmes (comportement enfant, émotions) |

### Solution
Script `tools/link_audio.py` :
- Manuel A (COA) → `editoc1_piste_01.mp3`
- Manuel C (CO) → `editoc1_piste_02.mp3`
- Cahier → sans audio (synthèse, utilise les médias du Manuel)

### Bonus — Vidéo YouTube
Ajout du champ `video_url` (embed YouTube) dans :
- Manuel A (bande-annonce)
- Cahier CO (question 11 utilise la vidéo du Manuel)
- Code `renderQuestion` : iframe YouTube + lecteur audio

### Commits
- `fix(audio): relie les pistes audio aux sections CO du Manuel (fixes #3)`

---

## 4. 🔍 Audit complet du Thème 1 (PDF vs JSON)

### Méthode
Audit manuel via Claude avec :
- `themes/T1.pdf` (source officielle)
- `data/edito-c1.final-tree.json` (notre structure)
- Prompt strict de comparaison

### Résultat de l'audit
Le JSON contenait **beaucoup de contenu inventé** par l'IA (quiz, grammaire, 
CE), et **manquait** le vrai contenu du PDF (exercices, tribune, questions).

### Écarts critiques identifiés
| Zone | Problème |
|---|---|
| **Conteneur C** | 4 questions manquantes sur 10, ordre inversé, Q6 mal typée, PE Q12 absente |
| **Conteneur B** | Texte de la tribune absent (l.1-119), Q5 manquante, CE inventée |
| **Cahier** | Exercices 1-15 du livre absents, quiz + débat inventés |
| **Grammaire** | Échauffement, tableau, PE Q4 remplacés par du générique |
| **Vocabulaire** | Intrus + manquants (malfaiteur, présomption d'innocence...) |

### Décision
- **Option A** : garder la structure Cahier actuelle (qui fonctionne dans l'UI) 
  et **ajouter** une nouvelle section "Exercices officiels du livre"
- **Option B** (rejetée) : supprimer tout et reconstruire à partir du PDF

---

## 5. 🛠️ Reconstruction du Thème 1

### Script 1 — `clean_theme1.py`
- Suppression du `quiz_revision` et de la `Production orale - Débat` (inventés)
- Correction du Conteneur C : 10 questions + 1 Production écrite (essai 250 mots)

### Script 2 — `extract_tribune.py`
- Extraction du texte de la tribune (pages 15-17 du PDF)
- Injection dans le Conteneur B (`texte_lecture`)
- Ajout de la Q5 "UE uniformisé" + renumérotation 6-10

### Script 3 — `add_cahier_exercices.py`
- Ajout d'une section `exercices_livre` au Cahier
- 15 exercices listés (vocabulaire, grammaire, PE, ABR, résumé)

### Script 4 — Correction `app.js`
- Ajout du moteur `renderExercicesLivre`
- Ajout du support vidéo YouTube (iframe) dans `renderQuestion`
- Gestion `video_url` + `audio` (pas de doublon)
- Réduction des labels de bulles (10 chars max au lieu de 14/16)

### Script 5 — Correction `app.css`
- Fix du chevauchement des bulles (`gap: 30px`, `padding-bottom: 50px`)

### Résultat
- Conteneur C : 3 bulles visibles (CO + PO + PE)
- Conteneur B : texte tribune + 10 questions
- Cahier : section "Exercices officiels du livre" (15 exercices)
- Vidéo YouTube : Manuel A + Cahier CO
- Audio : Manuel A + Manuel C + Cahier

---

## 6. 📊 État final du Thème 1

| Élément | Statut | Notes |
|---|---|---|
| Conteneur A (COA + PO) | ✅ | 7 Q COA + 3 Q PO, vidéo YouTube |
| Conteneur B (CE + PO) | ✅ | Texte tribune + 10 Q CE + 3 Q PO |
| Conteneur C (CO + PO + PE) | ✅ | 10 Q CO + 1 Q PO + 1 PE |
| Cahier (Vocabulaire) | 🟡 | Intrus à retirer, manquants à ajouter |
| Cahier (Grammaire) | 🟡 | À reconstruire (générique actuel) |
| Cahier (Exercices livre) | ✅ | 15 exercices listés |
| Médias (audio/vidéo) | ✅ | Bien placés |
| PWA offline | ✅ | Images + audios locaux |

**Alignement global avec le PDF : ~80%**

---

## 7. 🎯 Ce qui reste à faire sur le Thème 1

### Corrections de forme (priorité 1)
- [ ] Titres des conteneurs : "A. Je verrai toujours vos visages", 
      "B. Vers un horizon d'apaisement", "C. L'équithérapie en prison"
- [ ] Fautes de frappe : "Violater" → "Violer", "Juguer" → "Juger", 
      "plainte, plainte" → "plainte"
- [ ] QCM cassé (3 choix identiques dans la grammaire)
- [ ] Uniformiser les apostrophes (droites vs typographiques)

### Vocabulaire (priorité 2)
- [ ] Retirer les intrus : "la défense", "le passible", "juger", "un procès"
- [ ] Ajouter les manquants : malfaiteur, présomption d'innocence, 
      garde à vue, mise en examen, réquisitoire, relaxer, preuve...
- [ ] Corriger "aménagement de peine" (pas "arrangement")
- [ ] Corriger "médiation restaurative" (pas juste "médiation")
- [ ] Ajouter le bloc "Expressions" (juge et partie, ténor du barreau...)

### Grammaire (priorité 3)
- [ ] Reconstruire l'échauffement (Q1, Q2 du PDF)
- [ ] Reconstruire le tableau "Fonctionnement" (Q3 à trous)
- [ ] Ajouter la PE Q4 (anciens délinquants réinsérés)
- [ ] Corriger le QCM "se faire + participe passé" (3 choix identiques)

### Médias (priorité 4)
- [ ] Vérifier `piste_01` (bande-son de la vidéo ou audio séparé ?)
- [ ] Lier la vidéo YouTube à l'exercice 11 du Cahier (ABR)

---

## 8. 🗺️ Prochaines étapes (Thèmes 2 à 12)

### Pipeline validé (à répliquer)
1. **Audit** : `tools/audit_diff.py` (Gemini + PDF + JSON)
2. **Nettoyage** : `tools/clean_themeN.py`
3. **Extraction** : `tools/extract_tribune.py` (adapter aux thèmes)
4. **Cahier** : `tools/add_cahier_exercices.py`
5. **Médias** : `tools/link_audio.py` + `link_video.py`

### Thèmes à traiter (dans l'ordre)
1. ✅ Thème 1 : Justice, quelles alternatives ?
2. 🚧 Thème 2 : SOS démocratie (pistes 03-06 identifiées)
3. ⏳ Thème 3 à 12 : À faire

### Long terme
- [ ] Migration backend Rust (Axum + Tauri)
- [ ] Service Worker cache `images/` et `audios/` pour PWA offline complète
- [ ] Moteur de révision (réviser uniquement les cartes ratées)
- [ ] Mode sombre

---

## 9. 📝 Leçons apprises

### Ce qui a bien marché
- **Diagnostic console** (F12) pour les bugs UI
- **Audit IA** (Claude) avec PDF + JSON en parallèle
- **Scripts Python idempotents** (relançables sans casser)
- **Backups systématiques** (`*.bak1`, `*.bak2`, ...) avant chaque modification

### Pièges évités
- **URLs Pixabay temporaires** : ne jamais stocker l'URL, toujours 
  télécharger localement
- **`onerror="display:none"`** : masque les erreurs silencieusement → 
  toujours vérifier les images dans le DOM
- **Types de sections** : `renderQuestion` doit gérer les nouveaux types 
  (`exercices_livre`) sinon alerte "aucune question valide"
- **`.gitignore`** : vérifier qu'il n'ignore pas les images qu'on veut 
  versionner
- **Cache Service Worker** : toujours tester avec `Ctrl+Shift+R` ou 
  désactiver le SW en dev

### Décisions d'architecture (ADR)
| Date | Décision | Raison |
|---|---|---|
| 2026-12 | Pipeline TXT (abandon PDF) | PDF illisible (layout) |
| 2026-12 | Gemini + Groq avec fusion | Redondance + qualité |
| 2026-12 | Images locales (vs URLs) | PWA offline + pas d'expiration |
| 2026-12 | Audit via Claude (PDF vs JSON) | Trouve les écarts critiques |
| 2026-12 | Option A (Cahier) : garder + ajouter | Ne pas casser l'UI existante |
