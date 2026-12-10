## [0.9.0] — 2026-12-10 — `feat: Thème 4 complet + images générées + dépôt GitHub propre`

### Ajouté
- **Thème 4 ("Souffler le chaud et le froid")** : génération complète du JSON à partir du PDF, avec 6 conteneurs (A à F) et 8 catégories de vocabulaire.
  - Conteneurs : A (eau), B (chaleur), C (chauffage), D (Kumulus), E (Tahiti), F (AMAP).
  - Vocabulaire : La chaleur, L'eau, L'habitat, Les énergies, Le textile, Les causes et conséquences, Les solutions, Expressions.
  - Grammaire sur "si" (les différentes valeurs).
  - Sections spéciales : Stratégies (Débattre) et Atelier médiation.
- **Moteur pour les sections textuelles** (`information`, `strategies`, `mediation`) : affichage du texte, des objectifs, des consignes et des expressions.
- **Dictionnaire bilingue d'images** enrichi (`tools/image_references.py`) : 310 entrées (ajout des mots du Thème 4).
- **Images du Thème 4** : ~70 images générées via Pixabay (sur 77 flashcards).
- **Correspondance partielle** dans `build_queries` : le script nettoie les `recto` (enlève les parenthèses, genres, etc.) pour trouver la traduction même si le mot est écrit avec des précisions.
- **Fichier `.gitignore` propre** : ignore les images, audios, vidéos, PDF, ZIP, `user_data/` et secrets.
- **Archive ZIP** (`dalf-lab_backup.zip`, 227 Mo) pour le transfert complet de l'application.

### Modifié
- **`app.js`** : 
  - `loadData()` charge le Thème 4.
  - Ajout du CAS 8 dans `startLesson` pour les types `information`, `strategies`, `mediation`.
  - `renderProductionOrale` gère les sous-questions et les rôles.
- **`tools/fetch_images.py`** : ajout de la correspondance partielle pour les mots avec parenthèses.

### Corrigé
- **Suppression des images/audios/ZIP de l'historique Git** via `git filter-repo` (`.git` passé de 145 Mo à 856 Ko).
- **Remote `origin` restauré** après le nettoyage de l'historique.
- **Vidéo YouTube** (Tahiti) : format `/embed/` pour éviter le blocage.
- **Question 4 du Manuel F** : fusion des doublons en une seule question avec sous-questions (a, b, c).

### Nettoyage
- **Dépôt GitHub** : les médias sont désormais ignorés (`.gitignore`), le ZIP est hébergé dans les Releases.

### Modifié
- **Thème 3 (Vocabulaire)** : La grosse section "Le changement" a été découpée en 6 sections distinctes (`1. Changer`, `2. Les facteurs...`, `3. Les aspirations`, `4. Les clés...`, `5. Les freins...`, `6. Les leurres & Expressions`) pour correspondre aux catégories du PDF et améliorer l'expérience utilisateur (style Duolingo).

## [0.8.0] — 2026-12-10 — `feat: Thème 3, moteur QCM Cahier, Stratégies interactives`

### Ajouté
- **Thème 3 ("Osé, le changement !")** : génération complète du JSON à partir du PDF (From Scratch) avec l'IA, fidèle au contenu original.
  - 3 conteneurs (A, B, C) avec compréhension écrite/orale et productions.
  - 100+ flashcards (Changer, Facteurs, Aspirations, Clés, Freins, Leurres, Expressions).
  - Leçon de grammaire sur "tout" avec exercices QCM.
  - 22 exercices du cahier (dont les stratégies DALF).
- **Moteur interactif pour les exercices du cahier** (`renderExercicesCahier`, `renderQuestionCahier`, `checkAnswerCahier`) :
  - Affiche les QCM avec boutons cliquables.
  - Affiche les questions ouvertes avec zone de texte.
  - Gère le lecteur audio pour les exercices de compréhension orale.
  - Écran de fin avec score (sans alerte JS).
- **Section "DALF C1 – Stratégies : Compréhension de l'oral"** :
  - Exercice "Stratégies" (texte d'introduction).
  - Exercice "Type 1" (11 questions + audio piste 11).
  - Exercice "Type 2" (4 questions + audio piste 12).
- **Mémorisation de la section** (`window.currentExercicesCahierSection`) pour que les boutons "Quitter" et "Retour" fonctionnent correctement.

### Modifié
- **`app.js`** :
  - `loadData()` charge maintenant le Thème 3.
  - `startLesson()` gère les types `exercices_cahier` et `exercices_generes`.
  - `renderProductionOrale` et `renderProductionEcrite` gèrent les champs multiples (`consigne`, `texte`, `questions`, `sous_questions`, `roles`).
  - `renderExercicesCahier` affiche la liste des exercices et permet de les lancer individuellement.
- **`data/theme3.json`** : nouvelle structure interactive pour la section Stratégies.

### Corrigé
- **Bug de la page blanche** dans `renderQuestionCahier` (fonction coupée, il manquait la fin).
- **Boutons "Quitter" et "Retour"** dans les exercices du cahier (utilisent maintenant une variable de section mémorisée).
- **Alertes JS intempestives** en fin d'exercice (remplacées par un écran de score).

## [0.7.0] — 2026-12-10 — `feat: Nettoyage IA, images bilingues, refonte du JSON Thème 1 & 2`

### Ajouté
- **Dictionnaire bilingue d'images** (`tools/image_references.py`) : 117 entrées (français → anglais + contexte) pour éviter les faux-amis (ex: "avocat" ≠ 🥑). Utilisé par `tools/fetch-images-v2.py` et `tools/refetch-images.py`.
- **Architecture d'images par thème** : les images sont maintenant dans `images/theme-1/`, `images/theme-2/`, etc.
- **Scripts de maintenance** : `tools/move-images.py` (déplacement), `tools/cleanup-images.py` (nettoyage), `tools/refetch-images.py` (re-téléchargement ciblé).
- **Champs de traçabilité IA** dans le JSON : `"origine": "pdf"` vs `"origine": "genere"`, et `"source_pdf": false` pour les exercices inventés.
- **Moteur `renderExercicesCahier`** : gère l'affichage des 15 exercices du cahier et des exercices générés.
- **Affichage des rôles** dans `renderProductionOrale` pour les jeux de rôle.
- **Nettoyage complet du JSON Thème 1** via audit IA + PDF (fidélité restaurée, questions manquantes récupérées, textes bruités nettoyés).

### Modifié
- **`app.js`** : 
  - Routeur `startLesson` robuste (normalisation des types avec/sans accents, gestion de `comprehension_audiovisuelle`, `exercices_cahier`, `exercices_generes`, `a_batons_rompus`).
  - `renderProductionOrale` et `renderProductionEcrite` gèrent plusieurs champs (`consigne`, `texte`, `questions`).
  - Ajout de `renderExercicesCahier`.
- **`data/edito-c1.final-tree.json`** : structure hybride (compatible `app.js` + fidèle au PDF).

### Corrigé
- **Bugs d'affichage** : flashcards, texte de compréhension écrite, lecteur audio.
- **Erreur 403 Pixabay** : ajout du `User-Agent` dans les requêtes.
- **Faux-amis d'images** : "avocat" (fruit → professionnel), "juge" (arbre → magistrat), "vol" (avion → larcin), "cellule" (biologie → prison).
- **Crash `typeNormalized is not defined`** dans `startLesson`.

## [0.7.1] — 2026-12-06 — `feat(theme2): Thème 2 complet`

### Ajouté
- **Thème 2 (SOS démocratie)** :
  - 5 conteneurs (A, B, C, D, E) avec titres et contenus exacts du PDF.
  - Texte intégral de la tribune de Bruno Cautrès (Conteneur C).
  - Audios : piste_03 (A), piste_04 (B), piste_05 (D), piste_06 (E), piste_07 (Cahier ABR).
  - 5 sections de vocabulaire (Définitions, Dérives, Évaluer la démocratie, Systèmes politiques, Expressions).
  - Grammaire : les connecteurs logiques (échauffement, règle, 14 QCM).
  - À bâtons rompus : reformulation en français standard (8 QCM).
  - Production écrite : essai argumenté (5 étapes).
  - Corrigés IA (`corrige_ia`) pour toutes les questions ouvertes.
- **Architecture multi-fichiers** : `data/theme2.json` séparé du Thème 1.

### Modifié
- `app.js` : `loadData` charge les 2 fichiers et les fusionne en mémoire.
- `tools/fetch_missing_images.py` : traite les 2 fichiers JSON.
- 28 nouvelles images téléchargées (111 au total).

### Résultat
- **2 thèmes fonctionnels** (Thème 1 à 98%, Thème 2 à 100%).
- 111 images dans `images/`.
- 46 audios dans `audios/`.
- Pipeline "Claude" validé (prompt + JSON + fusion).

### TODO
- [ ] Thème 3 à 12 (pipeline Claude).
- [ ] Google Drive (optionnel).
- [ ] PWA offline complète (cache `sw.js`).

## [0.7.0] — 2026-12-06 — `feat(accounts): système multi-profils + Dashboard + Export/Import`

### Ajouté
- **Système de comptes multiples** (`db.js` + IndexedDB) :
  - Création de profils (nom, avatar, XP, progression).
  - Sélection de profil au démarrage ("Qui apprend aujourd'hui ?").
  - Bouton "👤 Profil" pour changer d'utilisateur.
- **Dashboard de progression** :
  - Carte XP total.
  - Carte QCM répondus (comptage réel via IndexedDB).
  - Carte Taux de réussite (calculé uniquement sur les QCM, pas les questions ouvertes).
  - Barres de progression par thème (sections complétées / total).
- **Export / Import JSON** :
  - Bouton "💾 Exporter" → télécharge un fichier `.json` avec le profil et toutes les réponses.
  - Bouton "📂 Importer" → restaure un profil depuis un fichier `.json`.
- **Corrigés IA** :
  - Les questions ouvertes peuvent afficher une "Proposition de correction" après validation.
  - Champ `corrige_ia` ajouté dans le JSON pour les questions qui en ont.

### Modifié
- `app.js` :
  - Refactorisation pour gérer `CURRENT_USER` (plus de `STATE` global).
  - `showProfileSelector()` : nouvel écran de sélection.
  - `showDashboard()` : nouveau tableau de bord.
  - `checkAnswer()` : sauvegarde chaque réponse dans IndexedDB (`saveAnswer`).
  - `completeLesson()` : sauvegarde l'XP et la progression dans IndexedDB (`saveUser`).
- `db.js` : ajout de `getAllUsers`, `deleteUser`, `saveAnswer`, `getUserAnswers`, `exportUserData`, `importUserData`.
- `index.html` : ajout de `<script src="db.js">` avant `app.js`.

### Résultat
- Application **multi-utilisateurs** avec persistance locale.
- **Dashboard** avec statistiques en temps réel.
- **Sauvegarde manuelle** par fichier JSON (portable, sans serveur).

### TODO
- [ ] Synchronisation Google Drive (optionnelle).
- [ ] Thème 2 (SOS démocratie) : audit + correction.
- [ ] Service Worker : cache des images et audios pour PWA offline complète.

---

## [0.6.4] — 2026-12-06 — `fix(theme1): Thème 1 terminé à 98%`

### Corrigé
- **Titres des conteneurs** :
  - A : "Je verrai toujours vos visages"
  - B : "Vers un horizon d'apaisement"
  - C : "L'équithérapie en prison"
- **Fautes de frappe** : "Violater" → "Violer", "Juguer" → "Juger", "plainte, plainte" → "plainte", "Comprehension" → "Compréhension".
- **Vocabulaire** : 6 sections reconstruites (5 thématiques + Expressions).
  - Intrus retirés : "la défense", "le passible", "juger", "un procès".
  - Manquants ajoutés : malfaiteur, présomption d'innocence, garde à vue, mise en examen, réquisitoire, relaxer, preuve, cour d'assises, tribunal correctionnel, viol, contravention, délit, crime...
  - Corrigé : "aménagement de peine" (pas "arrangement"), "médiation restaurative".
  - Ajout du bloc "Expressions" (juge et partie, ténor du barreau...).
  - Images téléchargées : 23 nouvelles, 42 conservées.
- **Grammaire** : reconstruite (voix passive, échauffement, tableau, PE).

### Résultat
- **Thème 1 à 98% aligné avec le PDF officiel**.
- 83 images dans `images/`.
- 3 cartes sans image (malfaiteur, réquisitoire, réinsertion — mots abstraits).

### TODO
- [ ] Images manquantes (malfaiteur, réquisitoire, réinsertion).
- [ ] Pipeline Thème 2 (SOS démocratie).
- [ ] PWA offline (cache `sw.js`).

## [0.6.4] — 2026-12-06 — `fix(theme1): Thème 1 terminé à 98%`

### Corrigé
- **Titres des conteneurs** :
  - A : "Je verrai toujours vos visages"
  - B : "Vers un horizon d'apaisement"
  - C : "L'équithérapie en prison"
- **Fautes de frappe** : "Violater" → "Violer", "Juguer" → "Juger", 
  "plainte, plainte" → "plainte", "Comprehension" → "Compréhension"
- **Vocabulaire** : 6 sections reconstruites (5 thématiques + Expressions)
  - Intrus retirés : "la défense", "le passible", "juger", "un procès"
  - Manquants ajoutés : malfaiteur, présomption d'innocence, garde à vue, 
    mise en examen, réquisitoire, relaxer, preuve, cour d'assises, 
    tribunal correctionnel, viol, contravention, délit, crime...
  - Corrigé : "aménagement de peine" (pas "arrangement"), 
    "médiation restaurative" (pas juste "médiation")
  - Ajout du bloc "Expressions" (juge et partie, ténor du barreau...)
  - Images téléchargées : 23 nouvelles, 42 conservées
- **Grammaire** : reconstruite (voix passive, échauffement, tableau, PE)

### Résultat
- **Thème 1 à 98% aligné avec le PDF officiel**
- 83 images dans `images/`
- 3 cartes sans image (malfaiteur, réquisitoire, réinsertion — mots abstraits)

### TODO
- [ ] Images manquantes (malfaiteur, réquisitoire, réinsertion)
- [ ] Pipeline Thème 2 (SOS démocratie)
- [ ] PWA offline (cache `sw.js`)

## [0.6.3] — 2026-12-03 — `fix(theme1): correction structurelle majeure`

### Corrigé
- **Conteneur C** : 10 questions de CO (au lieu de 6) + Production écrite 
  (essai argumenté 250 mots, Q12 du PDF)
- **Conteneur B** : texte de la tribune (l.1-119) injecté + Q5 "UE uniformisé" 
  restaurée (10 questions au lieu de 9)
- **Cahier** : suppression du quiz_revision et du débat inventés
- **Cahier** : ajout de la section "Exercices officiels du livre" (15 exercices 
  du PDF : vocabulaire, grammaire, PE, ABR, résumé)

### Ajouté
- `tools/clean_theme1.py` : nettoyage + correction C
- `tools/extract_tribune.py` : extraction texte du PDF → JSON
- `tools/add_cahier_exercices.py` : ajout des 15 exercices du livre
- `tools/audit_diff.py` : audit PDF vs JSON via Gemini
- Moteur `renderExercicesLivre` dans `app.js`
- Support vidéo YouTube (iframe) dans `renderQuestion`
- Champ `video_url` dans le JSON

### Modifié
- `app.js` : labels de bulles réduits (10 chars), gestion `exercices_livre`, 
  `video_url` + `audio` sans doublon
- `app.css` : fix du chevauchement des bulles (`gap: 30px`)

### Résultat
- Thème 1 aligné à ~80% avec le PDF officiel
- Conteneur C : 3 bulles visibles (CO + PO + PE)
- Cahier : 15 exercices du livre accessibles

### TODO
- [ ] Corrections de forme (titres, fautes de frappe)
- [ ] Vocabulaire (intrus + manquants)
- [ ] Grammaire (reconstruction)
- [ ] Audit + correction des Thèmes 2 à 12

---

## [0.6.2] — 2026-12-03 — `fix(audio): audio relié aux sections CO`

### Corrigé
- **Bug #3 (audio manquant)** : les 46 fichiers `.mp3` étaient présents 
  dans `audios/` mais aucun n'était référencé dans le JSON.
- Manuel A (COA) → `editoc1_piste_01.mp3`
- Manuel C (CO) → `editoc1_piste_02.mp3`
- Cahier → sans audio (synthèse, utilise les médias du Manuel)
- Vidéo YouTube (bande-annonce) ajoutée au Manuel A + Cahier

### Ajouté
- `tools/link_audio.py` : script de liaison audio ↔ sections
- Champ `video_url` dans le JSON (embed YouTube)
- Support iframe YouTube dans `renderQuestion`
- Garde-fou `trim()` pour ne pas afficher un lecteur audio vide

### Résultat
- Lecteur audio sur Manuel A, Manuel C, Cahier
- Vidéo YouTube sur Manuel A + Cahier

---

## [0.6.1] — 2026-12-03 — `fix(images): images Pixabay en local`

### Corrigé
- **Bug #1 (flashcards sans visuel)** : les 54 URLs Pixabay étaient 
  **temporaires** (`webformatURL`) et expirées → HTTP 400 → 
  `onerror="this.style.display='none'"` cachait les images.
- Téléchargement local de 60 images dans `images/` (13 Mo)
- Normalisation des noms de fichiers (ASCII, .jpg)
- 6 cartes avec `image_url` vide reliées à leurs fichiers

### Ajouté
- `tools/fetch_images.py` v2 (téléchargement local + dry-run + slugify)
- `tools/normalize_images.py` v3 (normalisation + relien auto)
- `images/` : 60 images versionnées dans Git

### Modifié
- `.gitignore` : images décommentées (nécessaires pour PWA offline)
- Ignore les backups (`*.bak*`)

### Résultat
- 60/60 flashcards avec image locale
- PWA fonctionne hors ligne (images en cache)

## [0.6.1] — 2026-12-03 — `fix(images): images Pixabay en local`

### Corrigé
- **Bug #1 (flashcards sans visuel)** : les URLs Pixabay temporaires
  (`webformatURL`, expirées → HTTP 400) sont remplacées par **60 images
  locales** dans `images/`, versionnées dans Git (PWA offline).
- **Normalisation** : 6 images avec accents/espaces/.jpeg renommées
  en slug ASCII `.jpg` (`délibérer.jpeg` → `deliberer.jpg`, etc.).
- **6 cartes avec `image_url` vide** (procureur, prévenu, enfreindre,
  passible, délibérer, prévenir la récidive) reliées à leurs fichiers.

### Modifié
- `tools/fetch_images.py` → **v2** : téléchargement local (au lieu de
  stocker l'URL temporaire), slugify, `--dry-run`, rate limit, gestion
  des erreurs réseau.
- `tools/normalize_images.py` → **v3** : ignore `.gitkeep` et les
  fichiers non-images, rapport détaillé, relié automatiquement les
  `image_url` vides aux fichiers existants.

### Ajouté
- `images/` : 60 images locales (~13 Mo), versionnées dans Git.
- `images/.gitkeep` : pour versionner le dossier.

### Résultat
- **60/60 flashcards ont une image** ✅
- Thème 1 : 60 flashcards avec images + 95 QCM
- PWA **réellement offline** (images en cache local)

### Notes
- Les images sont maintenant **permanentes** (plus de risque d'expiration).
- `sw.js` devra être mis à jour pour cacher `images/` dans le Service
  Worker (à faire dans une prochaine session).


## [0.6.0] — 2026-11-12 — `feat: Arbre complet Thème 1 + sections IA + minuteur oral`

### Ajouté
- **Arbre complet du Thème 1** (`data/edito-c1.final-tree.json`) : 
  - Manuel divisé en 3 cartes (Conteneur A, B, C).
  - Cahier divisé en 11 sections : 5 niveaux de vocabulaire + Grammaire + Compréhension orale + Compréhension écrite + Production orale + À bâtons rompus + Quiz de révision.
- **Moteur `renderProductionOrale`** : Écran dédié avec minuteur interactif (bouton Démarrer / Pause / Reprendre).
- **Scripts de fusion IA** :
  - `tools/ai-gemini-tree.py` : Analyse le PDF T1.pdf avec Gemini pour proposer un arbre.
  - `tools/ai-groq-tree.py` : Analyse le PDF T1.pdf avec Groq pour proposer un arbre alternatif.
  - `tools/merge-trees.py` : Fusionne les propositions Gemini/Groq avec notre structure.
  - `tools/fill-cahier-v2.py` : Génère les QCM manquants (Grammaire, Compréhension orale, Compréhension écrite, Quiz de révision).
  - `tools/recover-abr.py` : Récupère les 10 QCM de "À bâtons rompus" depuis `edito-c1.theme1.json`.
  - `tools/restore-images.py` : Réinjecte les images Pixabay dans les flashcards.
  - `tools/fix-grammaire.py` : Génère l'échauffement et la règle de grammaire.
  - `tools/fix-comp-ecrite.py` : Génère le texte de compréhension écrite.
  - `tools/ai-fix-tree.py` : Répare automatiquement les sections vides.

### Modifié
- **`app.js`** :
  - `startLesson` : Routeur défensif (détecte `flashcards` avant le type, `toLowerCase().trim()` pour éviter les erreurs de casse).
  - `renderQuestion` : Affiche `texte_lecture` dès qu'il existe (plus besoin de `type === "comprehension_ecrite"`).
  - `showHome` : Icônes complètes pour les nouveaux types (🎧, 📖, 🗣️, 🏆).
  - `completeLesson` : Ajout de `production_orale` dans les sections non-QCM.
- **`data/edito-c1.final-tree.json`** : Fichier de référence pour l'UI (100 éléments interactifs).

### Résultat
- **Thème 1 complet** : 60 flashcards (avec images) + 5 QCM Grammaire + 5 QCM Compréhension orale + 5 QCM Compréhension écrite + 10 QCM À bâtons rompus + 10 QCM Quiz de révision = **95 QCM + 60 flashcards**.

### 🚧 TODO (Prochaine session)
- [ ] **Corriger l'affichage des flashcards** (données OK dans le JSON, problème dans `renderFlashcards`).
- [ ] **Corriger l'affichage du texte de compréhension écrite** (données OK, problème dans `renderQuestion`).
- [ ] **Ajouter les fichiers audio** dans l'arbre (associer les `.mp3` aux sections de compréhension orale).
- [ ] **Tester le minuteur de production orale**.
- [ ] **Passer au Thème 2** avec le pipeline validé.

# Changelog — DALF Lab

Toutes les évolutions notables de ce projet sont documentées dans ce fichier.
Le format suit une chronologie basée sur l'historique Git (branches `main` et `dev`).

---

## 🏛️ Phase 1 : Les Fondations (Branche `main`)

Cette phase correspond au prototype initial, à la mise en place de la PWA et à l'extraction manuelle des premières ressources.

### [0.1.0] - Commit `02addd5` — `commit initial`
- Création du dépôt et des premiers fichiers de base.

### [0.1.1] - Commit `1158b1e` — `PWA (installation, hors ligne) et profils de manuel`
- Mise en place du Manifest et du Service Worker (`sw.js`).
- Création des premiers profils de manuels (Édito C1, Cosmopolite 5).

### [0.1.2] - Commit `74a1b85` — `Import : détection plus tolérante et diagnostic`
- Ajout d'une fonction d'import de fichiers plus robuste.

### [0.1.3] - Commit `fd3bd45` — `Import : reconstitution des lignes`
- Amélioration du parser pour reconstituer les lignes à partir des morceaux de texte extraits.

### [0.1.4] - Commit `6e3edc4` — `Ajout de ressources à la main`
- Ajout manuel de transcriptions, corrigés et textes par étape.

### [0.1.5] - Commit `1201684` — `Ajout d'une option IA pour générer du contenu`
- Première intégration de l'IA (Gemini) pour générer du contenu d'après les sujets du livre.

### [0.2.0] - Commit `99a47fb` — `refactor: découpage index.html en app.js/app.css`
- **Refactoring majeur** : Le fichier monolithique `index.html` est découpé en `app.js`, `app.css` et un dossier `data/`.
- Amélioration de la robustesse (`esc()`, `nz()`, garde-fous).

### Merge - Commit `edcfb99` — `Merge pull request #1 from gerryDreamer/dev`
- Première fusion de la branche `dev` dans `main`. Le prototype est officiellement stable.

---

## 🚀 Phase 2 : L'Industrialisation (Branche `dev`)

Cette phase correspond à la création du pipeline de données complet (PDF, TXT, IA) et à la reconstruction des 12 thèmes.

### [0.3.0] - Commit `046d744` — `feat(tools): extraction PDF fiable`
- Intégration de `pdfplumber` pour une extraction fiable du PDF.

### [0.3.1] - Commit `7e9c31f` — `feat(tools): rattachement des ressources aux 12 thèmes`
- Les transcriptions et corrigés sont désormais rattachés aux bons thèmes.

### [0.3.2] - Commits `d53cfec`, `3d3d4d7`, `06be258` — `Parser TXT Édito C1 (v4 à v7)`
- Création de `label-txt.py` pour parser les fichiers TXT.
- Version 7 : **34 transcriptions** et **48 corrigés** (100% de réussite).

### [0.3.3] - Commit `4190061` — `feat(tools): gen-lecons.py`
- Création du script `gen-lecons.py` qui génère un squelette de `lecons.json` à partir du manuel.

### [0.4.0] - Commit `38cc48b` — `docs: mise à jour complète`
- Mise à jour du `README.md`, `ARCHITECTURE.md`, `PIPELINE.md` et `CHANGELOG.md`.

### [0.4.1] - Commit `19e5979` — `chore: gitignore les outils archivés`
- Nettoyage du dépôt en ignorant les anciens scripts et les fichiers `.old`.

### [0.4.2] - Commit `1157060` — `feat(tools): parser PDF par thème`
- Découpage du parser pour traiter les **12 thèmes** individuellement (**53 conteneurs**, **337 questions** extraites).

### [0.4.3] - Commit `8243827` — `docs: mise à jour de l'architecture`
- Documentation de la refonte UI "Duolingo" et du pipeline IA.

### [0.4.4] - Commit `3286cc3` — `chore: ajout de l'atelier et scripts de comparaison`
- Ajout de l'atelier de test HTML et des scripts de comparaison de sources.

### [0.4.5] - Commit `5b24f2f` — `feat(data): 12 thèmes reconstruits par l'IA`
- L'IA (Gemini) reconstruit les 12 thèmes et fusionne tout dans `final.json`.

---

## 🎨 Phase 3 : L'Expérience Utilisateur (Branche `dev`, session actuelle)

Cette phase marque la refonte totale de l'interface (style Duolingo) et le sauvetage du contenu du Cahier via l'IA.

### [0.5.0] - Commit `ce270ac` — `feat: Cahier Thème 1 restructuré + refonte UI Duolingo`

**Ajouté :**
- **Refonte de l'UI (`app.css`)** : Arbre de compétences avec des bulles rondes alternées (effet serpent) et une ligne de progression verticale.
- **Nouveaux moteurs (`app.js`)** :
  - `renderGrammaire` : Parcours en 3 étapes (Échauffement → Règle → Entraînement).
  - `renderProductionEcrite` : Éditeur de texte avec sauvegarde locale (`localStorage`).
  - `renderFlashcards` : Gestion des images, animation de flip 3D.
- **Moteur "À bâtons rompus"** : Nouveau type de section pour les QCM classiques.
- **Scripts d'enrichissement IA** :
  - `structurer-cahier.py`, `finalize-cahier.py` : Reconstruction du Cahier (60 flashcards, 10 QCM) avec Groq (`openai/gpt-oss-120b`).
  - `fetch_images.py` : Téléchargement automatique des images via l'API Pixabay.
- **Nouvelles données** : `data/edito-c1.structured.json` (54 flashcards avec images + 10 QCM).

**Modifié :**
- `app.js` : Ajout de `escapeHtml`, `loadData` pointe vers `structured.json`, `startLesson` route vers le bon moteur.

**Corrigé :**
- Erreur `Cannot read properties of undefined (reading 'split')` (ajout de garde-fous).
- Bug d'affichage des flashcards (face "verso" restaurée).
- Modèle IA obsolète remplacé par `openai/gpt-oss-120b`.

### [0.5.1] - Commit `9b6b824` — `chore: ignore les fichiers de sauvegarde d'éditeur (*~)`
- Ajout de `*~` au `.gitignore` pour ne pas polluer le dépôt.

---

## 🗺️ Prochaines Étapes (Feuille de Route)
- [ ] Générer les QCM de la section **Grammaire** du Thème 1 (actuellement vide).
- [ ] Appliquer le pipeline `finalize-cahier.py` aux **Thèmes 2 à 12**.
- [ ] Corriger les sections sans `type` dans les Thèmes 2, 4, 6, 8, 9, 10.
- [ ] Implémenter un minuteur pour la **Production Orale**.
- [ ] (Long terme) Migration vers une architecture Backend en **Rust (Axum + Tauri)**.

## [0.5.0] — 2026-11-10 — `feat: Cahier interactif + Arbre Duolingo`

### Ajouté
- **Refonte de l'UI (`app.css`)** : Les sections sont désormais affichées sous forme d'un chemin vertical "serpentin" avec des bulles rondes (style Duolingo).
- **Nouveaux moteurs de leçon (`app.js`)** :
  - `renderGrammaire` : Parcours en 3 étapes (Échauffement → Règle → Entraînement).
  - `renderProductionEcrite` : Éditeur de texte avec sauvegarde locale (`localStorage`).
  - `renderFlashcards` : Gestion des images, bouton "Carte suivante", animation de flip.
- **Moteur "À bâtons rompus"** : Nouveau type de section pour les QCM classiques.
- **Scripts d'enrichissement** :
  - `tools/structurer-cahier.py` : Utilise Groq (Llama 3 / GPT-OSS 120B) pour restructurer le Cahier.
  - `tools/finalize-cahier.py` : Extrait le vocabulaire exact (60 flashcards) et les 10 QCM du livre à partir du texte brut.
- **Images des flashcards** : `tools/fetch_images.py` télécharge les images depuis Pixabay pour chaque mot du vocabulaire.

### Modifié
- **`data/edito-c1.structured.json`** : Nouveau fichier de données de référence pour l'UI. Contient le Thème 1 avec 54 flashcards (images incluses) et 10 QCM.
- **`app.js`** : 
  - `escapeHtml` sécurise l'affichage des textes.
  - `loadData` charge `structured.json`.
  - `startLesson` route vers le bon moteur (`vocabulaire`, `grammaire`, `production_ecrite`, `a_batons_rompus`).

### Corrigé
- **Erreur "Cannot read properties of undefined (reading 'split')"** : Ajout de garde-fous (`section.type || "leçon"`) pour les sections sans type.
- **Bug d'affichage des flashcards** : Restauration de la face "verso" (retournement 3D).
- **Modèle IA obsolète** : Remplacement de `llama3-70b-8192` par `openai/gpt-oss-120b`.

### TODO (Prochaines étapes)
- [ ] Générer les QCM de la section Grammaire (Thème 1).
- [ ] Ajouter les sections "À bâtons rompus" pour les Thèmes 2 à 12.
- [ ] Implémenter un minuteur pour la Production Orale.
- [ ] Ajouter un écran de révision (réviser uniquement les cartes ratées).
- [ ] Corriger les sections sans `type` dans les Thèmes 2, 4, 6, 8, 9, 10.
---

## 📄 3. `docs/CHANGELOG.md`

```markdown
# Changelog — DALF Lab

## [0.4.0] — 2025-11-07 — `feat: pipeline TXT`

### Ajouté
- `tools/label-txt.py` (v8) : parser TXT Édito C1
  - Découpe par pages (`--------`)
  - Détecte 34 transcriptions + 48 corrigés (100%)
  - Détecte conteneurs A-G, sections, 475 questions
  - Whitelist conteneurs, filtre pages vides, fusion conteneurs
- `tools/gen-lecons.py` : génère `data/edito-c1.lecons.json`
  - 12 thèmes, 23 conteneurs, 134 sections, 475 questions
  - IDs uniques (`T1-A-comp_audio-q1`)
  - QCM vides (`"qcm": []`)
- `data/edito-c1.manuel.json` : contenu structuré
- `data/edito-c1.ressources.json` : 34 trans + 48 corr
- `data/edito-c1.lecons.json` : squelette
- `docs/PIPELINE.md` : pipeline TXT (remplace PDF)

### Modifié
- `README.md` : vue d'ensemble TXT
- `docs/ARCHITECTURE.md` : pipeline TXT
- `sw.js` : `dalf-v6` → `dalf-v7` (si applicable)

### Archivé
- `tools/label.py` (PDF, v4)
- `tools/extract.py` (PDF, v4)
- `tools/poc.mjs`, `tools/debug-theme.py`, `tools/test-layout.py`

### TODO
- Améliorer détection conteneurs collés (`B Vers un horizon...`)
- Dédupliquer les questions par texte
- Atelier d'étiquetage manuel

---

## [0.3.0] — 2025-11-05 — `docs: documentation complète`

### Ajouté
- `docs/ARCHITECTURE.md`, `docs/CHANGELOG.md`, `docs/PIPELINE.md`
- `README.md` réécrit

### Documenté
- 7 tentatives `seg()` → `seg7()` (échecs)
- Bascule PDF → TXT

---

## [0.2.0] — 2025-11-01 — `refactor: découpage + robustesse`

### Modifié
- `index.html` → `app.js` + `app.css` + `data/`
- `sw.js` : `dalf-v5` → `dalf-v6`

### Corrigé
- `esc()` échappe `"` et `'`
- `nz()` gère `œ`/`æ`/`ß`
- Garde-fou Gemini, AbortController, etc.

---

## [0.1.0] — 2025-10-31 — `feat: prototype initial`

### Ajouté
- Prototype monolithique
- Manifest, Service Worker
- Profils Édito C1, Cosmopolite 5
- 4 leçons, lecteur, écriture, liens, import PDF, IA
