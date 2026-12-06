## ✅ État des Thèmes

### Thème 1 — Justice, quelles alternatives ?
- [x] Arbre complet (Manuel A/B/C + Cahier).
- [x] 60 flashcards avec images locales.
- [x] 95 QCM.
- [x] Vidéo YouTube + audios.
- [x] 15 exercices officiels du livre.
- [x] Titres, fautes, vocabulaire, grammaire corrigés.
- **Statut : 98%** (3 images manquantes : malfaiteur, réquisitoire, réinsertion).

### Thème 2 — SOS démocratie
- [x] 5 conteneurs (A, B, C, D, E).
- [x] Tribune de Bruno Cautrès (texte intégral).
- [x] 5 sections de vocabulaire.
- [x] Grammaire (connecteurs logiques + 14 QCM).
- [x] À bâtons rompus (8 QCM).
- [x] Production écrite.
- [x] Audios (pistes 03, 04, 05, 06, 07).
- [x] 28 images téléchargées.
- [x] Corrigés IA.
- **Statut : 100%** (11 mots abstraits sans image).

### Prochains thèmes
3. ⏳ Thème 3 — À faire
4. ⏳ Thème 4 à 12 — À faire
---

### 3. `docs/NOTES.md` — Mettre à jour (si tu en as un)

```markdown
# Notes de développement — DALF Lab

Dernière mise à jour : 2026-12-06

## 🎯 Stratégie actuelle

- **Thème 1 = laboratoire** : perfectionné à 98%, pipeline validé pour les autres thèmes.
- **Multi-profils** : système complet (IndexedDB + Export/Import).
- **Arbres spécifiques** : chaque thème aura son propre arbre adapté.

## ✅ État du Thème 1

- [x] Arbre complet (Manuel A/B/C + Cahier).
- [x] 60 flashcards avec images locales.
- [x] 95 QCM (dont 10 CO Conteneur C, 10 CE Conteneur B).
- [x] Vidéo YouTube (Manuel A + Cahier).
- [x] Audio (Manuel A, Manuel C).
- [x] 15 exercices officiels du livre (Cahier).
- [x] Titres et fautes corrigés.
- [x] Vocabulaire reconstruit (6 sections).
- [x] Grammaire reconstruite.
- [x] Corrigés IA (partiels).

## 🚧 En cours

- [ ] Images manquantes (malfaiteur, réquisitoire, réinsertion).
- [ ] Corrigés IA pour toutes les questions ouvertes.

## 🗺️ Prochains thèmes

1. ✅ Thème 1 — Justice, quelles alternatives ?
2. 🚧 Thème 2 — SOS démocratie (pistes 03-06 identifiées).
3. ⏳ Thème 3 à 12.

## 🧭 Décisions d'architecture (ADR)

| Date | Décision | Raison |
|---|---|---|
| 2026-12 | Images locales (vs URLs Pixabay) | PWA offline + pas d'expiration |
| 2026-12 | IndexedDB (vs localStorage seul) | Structure No-SQL, multi-profils |
| 2026-12 | Export/Import JSON (vs Google Drive) | Pas de dépendance externe |
| 2026-12 | Audit via Claude (PDF vs JSON) | Trouve les écarts critiques |

## 📊 Chiffres clés

- **12 thèmes** dans le pipeline.
- **60 flashcards** avec images (Thème 1).
- **95 QCM** (Thème 1).
- **83 images** dans `images/` (13 Mo).
- **46 fichiers audio** dans `audios/`.
- **6 sections** de vocabulaire (Thème 1).
- **15 exercices** officiels du livre (Thème 1).
- **3 profils** supportés (multi-comptes).
- **Export/Import** JSON fonctionnel.

# Notes de développement — DALF Lab

Dernière mise à jour : 2026-12-03

## 🎯 Stratégie actuelle

- **Thème 1 = laboratoire** : on le perfectionne à 100% avant de passer aux autres.
- **Pipeline d'audit** : PDF + JSON → Gemini/Claude → rapport d'écarts.
- **Pipeline de correction** : scripts Python idempotents + backups.
- **Arbres spécifiques** : chaque thème aura son propre arbre (sections variables).

## ✅ État du Thème 1

### Ce qui fonctionne
- [x] Arbre complet (Manuel A/B/C + Cahier)
- [x] 60 flashcards avec images locales
- [x] 95 QCM (dont 10 CO Conteneur C, 10 CE Conteneur B)
- [x] Vidéo YouTube (Manuel A + Cahier)
- [x] Audio (Manuel A piste_01, Manuel C piste_02)
- [x] 15 exercices officiels du livre (section Cahier)
- [x] Minuteur production orale
- [x] PWA offline (images + audios locaux)

### Ce qui reste à faire
- [ ] Corrections de forme (titres, fautes de frappe)
- [ ] Vocabulaire (intrus + manquants)
- [ ] Grammaire (reconstruction)
- [ ] Audit + correction des Thèmes 2 à 12

## 🐛 Bugs connus

### Bug #1 — Flashcards sans images ✅ RÉSOLU (2026-12-03)
URLs Pixabay temporaires → téléchargement local.

### Bug #2 — texte_lecture non affiché ✅ RÉSOLU (déjà corrigé)
Cache navigateur / ancienne version du code.

### Bug #3 — Audio manquant ✅ RÉSOLU (2026-12-03)
Champ `audio` ajouté dans le JSON + liaison via `link_audio.py`.

## 🧭 Décisions d'architecture (ADR)

| Date | Décision | Raison |
|---|---|---|
| 2026-12 | Pipeline TXT (abandon PDF pour extraction) | PDF illisible |
| 2026-12 | Gemini + Groq avec fusion | Redondance + qualité |
| 2026-12 | Images locales (vs URLs) | PWA offline + pas d'expiration |
| 2026-12 | Audit via Claude (PDF vs JSON) | Trouve les écarts critiques |
| 2026-12 | Option A (Cahier) : garder + ajouter | Ne pas casser l'UI |

## 🗺️ Prochains thèmes

1. ✅ Thème 1 — Justice, quelles alternatives ?
2. 🚧 Thème 2 — SOS démocratie (pistes 03-06 identifiées)
3. ⏳ Thème 3 à 12

## 📊 Chiffres clés

- **12 thèmes** dans le pipeline
- **60 flashcards** avec images (Thème 1)
- **95 QCM** (Thème 1)
- **46 fichiers audio** dans `audios/`
- **60 images locales** dans `images/` (13 Mo)
- **15 exercices** officiels du livre (Thème 1)
- **3 bugs** résolus (flashcards, texte_lecture, audio)

# Notes de développement — DALF Lab

## 📅 Dernière mise à jour : 12/11/2026

---

## 🎯 État actuel du projet

### ✅ Ce qui fonctionne
- **Arbre du Thème 1** : Manuel (3 cartes A, B, C) + Cahier (11 sections).
- **95 QCM générés par l'IA** : Grammaire (5), Compréhension orale (5), Compréhension écrite (5), À bâtons rompus (10), Quiz de révision (10), plus les 60 flashcards.
- **60 flashcards** avec images Pixabay (les données sont dans le JSON).
- **Minuteur de production orale** (démarrer/pause/reprendre).
- **Pipeline IA** : Gemini + Groq avec fallbacks et scripts de fusion.
- **Documentation** : `CHANGELOG.md`, `ARCHITECTURE.md`, `NOTES.md`.

### 📁 Fichiers clés
- `data/edito-c1.final-tree.json` : **Fichier de référence** pour l'UI (100 éléments interactifs).
- `app.js` : UI et moteurs de leçons.
- `app.css` : Design Duolingo.
- `tools/` : Scripts Python de génération et fusion.

---

## 🚨 Problèmes connus (à corriger en priorité)

### 🔴 Bug 1 : Les flashcards ne s'affichent pas
- **Symptôme** : Quand on clique sur une bulle de vocabulaire (ex: "Les acteurs"), rien ne s'affiche (ou une alerte "Aucune flashcard générée").
- **Cause probable** : 
  - Soit `renderFlashcards` n'est pas appelée (problème dans `startLesson`).
  - Soit `section.flashcards` est vide ou mal lu.
  - Soit une erreur JS silencieuse bloque l'affichage.
- **Diagnostic à faire** :
  1. Ouvrir la console (F12) et cliquer sur une flashcard.
  2. Copier l'erreur affichée (le cas échéant).
  3. Vérifier dans le JSON que `section.flashcards` contient bien des cartes (on l'a déjà fait, 24 cartes pour "Les acteurs").
- **Piste de correction** :
  - Vérifier que `startLesson` passe bien `section` à `renderFlashcards`.
  - Ajouter des `console.log` pour tracer le flux.
  - Vérifier que `currentFlashcardIndex` est bien réinitialisé à 0.

### 🔴 Bug 2 : Le texte de compréhension écrite ne s'affiche pas
- **Symptôme** : Quand on clique sur "Compréhension écrite", les questions s'affichent mais le texte (`texte_lecture`) n'apparaît pas en haut.
- **Cause probable** : 
  - Le texte est bien dans le JSON (`texte_lecture: "En France, la justice restaurative..."`), mais la condition d'affichage dans `renderQuestion` ne le détecte pas.
- **Piste de correction** :
  - Vérifier que `currentLesson.texte_lecture` est bien défini au moment de l'appel à `renderQuestion`.
  - Remplacer la condition par : `if (currentLesson.texte_lecture)` (sans vérifier `type === "comprehension_ecrite"`).
  - Ajouter un `console.log(currentLesson.texte_lecture)` pour vérifier.

### 🟡 Bug 3 : Fichiers audio manquants
- **Symptôme** : Aucun audio n'est associé aux sections de compréhension orale.
- **Cause probable** : 
  - Le champ `audio` n'est pas présent dans les sections du JSON (ou il est vide/`"Non spécifié"`).
- **Piste de correction** :
  - Associer manuellement les fichiers `.mp3` (dans `audios/`) aux sections de compréhension orale.
  - Ex: `edito-c1_piste_01.mp3` pour le film, `edito-c1_piste_02.mp3` pour l'équithérapie, etc.
  - Ajouter le champ `audio: "edito-c1_piste_XX.mp3"` dans les sections correspondantes.

---

## 🗺️ Plan détaillé pour la prochaine session

### Étape 1 : Diagnostic et correction des flashcards (30-45 min)
1. **Ouvrir la console** (F12) sur la page de l'arbre.
2. **Cliquer sur une flashcard** (ex: "Les acteurs").
3. **Copier l'erreur** (s'il y en a une).
4. **Vérifier dans le JSON** que `section.flashcards` est bien rempli.
5. **Ajouter des `console.log`** dans `startLesson` et `renderFlashcards` pour tracer le flux :
   ```javascript
   console.log("startLesson appelé avec :", sectionIdx, "section =", section);
   console.log("flashcards =", section.flashcards);

# Notes de développement — DALF Lab

## État actuel (12/11/2026)
- **Thème 1 (La Justice)** : Structure 100% complète.
  - Manuel : 3 cartes (A, B, C) avec sections.
  - Cahier : 11 sections (5 niveaux vocab + Grammaire + Comp orale + Comp écrite + Prod orale + À bâtons rompus + Quiz).
  - Total : 60 flashcards + 95 QCM.
- **Fichier de référence** : `data/edito-c1.final-tree.json`.

## 🚨 Problèmes connus (à corriger en priorité)
1. **Flashcards ne s'affichent pas** : les données sont bonnes (60 cartes avec `image_url`), mais `renderFlashcards` ne semble pas se déclencher correctement.
2. **Texte de compréhension écrite ne s'affiche pas** : le `texte_lecture` existe dans le JSON mais n'apparaît pas à l'écran.
3. **Fichiers audio manquants** : les `.mp3` ne sont pas associés aux sections dans l'arbre.

## 🎯 Stratégie
- **Thème 1 = Laboratoire** : On corrige les 3 bugs ci-dessus avant de passer aux autres thèmes.
- **Arbres spécifiques** : chaque thème aura son propre arbre, adapté à son contenu.
- **Pipeline par thème** : on applique `finalize-cahier.py` + `fetch_images.py` + `merge-trees.py` thème par thème.

## Prochains thèmes (dans l'ordre)
1. Thème 2 : SOS démocratie
2. Thème 3 : ...

# Notes de développement — DALF Lab

## Stratégie actuelle (Décision du 12/11/2026)
- **Thème 1 = Laboratoire** : On perfectionne le Thème 1 à 100% avant de passer aux autres.
- **Arbres spécifiques** : Chaque thème aura son propre arbre, adapté à son contenu (certains n'auront pas les mêmes sections).
- **Pipeline par thème** : On applique le pipeline (`finalize-cahier.py` + `fetch_images.py` + `merge-trees.py`) thème par thème, en adaptant les scripts si nécessaire.

## État du Thème 1 (en cours de perfectionnement)
- [x] Manuel A, B, C reconstruit.
- [x] Cahier : 8 niveaux de vocabulaire + Grammaire + À bâtons rompus.
- [x] Images Pixabay pour le vocabulaire (54/60).
- [ ] Compréhension orale (film + équithérapie) : à remplir avec les vraies questions.
- [ ] Compréhension écrite (justice restaurative) : à remplir avec les vraies questions.
- [ ] Production orale (débat) : à tester.
- [ ] Quiz de révision : à générer.
- [ ] Grammaire : à générer les 5 QCM.

## Prochains thèmes (dans l'ordre)
1. Thème 2 : SOS démocratie
2. Thème 3 : ...
(etc.)
