const $ = s => document.querySelector(s);
const app = $("#app");

// Données globales
let DATA = null;
let CURRENT_USER = null; // L'utilisateur actif
let STATE = { xp: 0, completed: {} };

// Variables de session
let currentLesson = null;
let currentQuestionIndex = 0;
let currentScore = 0;
let currentSelection = null;
let validQuestions = [];
let currentFlashcardIndex = 0;

window.escapeHtml = function(text) {
  if (!text) return "";
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
};

// Chargement initial
async function loadData() {
  app.innerHTML = '<p style="text-align:center; padding:40px; color:var(--mu)">Chargement des thèmes...</p>';
  try {
    // Thème 1
    const r1 = await fetch("data/edito-c1.final-tree.json");
    if (!r1.ok) throw new Error("Thème 1 introuvable.");
    const data1 = await r1.json();
    
    // Thème 2 (fichier plat : { theme: 2, ... })
    const r2 = await fetch("data/theme2.json");
    let themes2 = [];
    if (r2.ok) {
      const data2 = await r2.json();
      // Si le fichier contient directement un thème (pas un tableau)
      if (data2.theme) {
        themes2 = [data2];  // On l'enveloppe dans un tableau
      } else if (data2.themes) {
        themes2 = data2.themes;  // Si c'est déjà un tableau
      }
    } else {
      console.warn("⚠️ Thème 2 introuvable.");
    }
    
    // Fusion en mémoire
    DATA = {
      themes: [...data1.themes, ...themes2]
    };
    
    console.log(`✅ ${DATA.themes.length} thème(s) chargé(s)`);
    DATA.themes.forEach(t => console.log(`   - Thème ${t.theme} : ${t.titre}`));
    
    window.showProfileSelector();
  } catch (e) {
    app.innerHTML = `<p style="color:red; padding:20px;">Erreur : ${e.message}</p>`;
  }
}

// --- 1. ÉCRAN DE SÉLECTION DE PROFIL ---
window.showProfileSelector = async function() {
  const users = await window.getAllUsers();
  
  let html = `<header><h1>DALF Lab</h1></header><main style="max-width:600px; margin:0 auto; padding:20px;">
    <h2 style="text-align:center;">Qui apprend aujourd'hui ?</h2>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:15px; margin-top:30px;">`;
    
  users.forEach(u => {
    html += `<div class="unit-card" style="text-align:center; cursor:pointer;" onclick="window.loginUser('${u.id}')">
      <div style="font-size:3rem;">👤</div>
      <h3 style="margin:10px 0;">${window.escapeHtml(u.name)}</h3>
      <p style="color:var(--mu); margin:0;">⭐ ${u.xp} XP</p>
    </div>`;
  });
  
  html += `</div>
    <div style="margin-top:30px; text-align:center;">
      <button class="btn-primary" style="max-width:300px; margin:0 auto;" onclick="window.createNewProfile()">+ Nouveau profil</button>
    </div>
  </main>`;
  app.innerHTML = html;
}

window.createNewProfile = async function() {
  // Créer une modal
  const modal = document.createElement('div');
  modal.id = 'modal-new-profile';
  modal.style.cssText = `
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    background: rgba(0,0,0,0.5); display: flex; align-items: center;
    justify-content: center; z-index: 1000;
  `;
  
  modal.innerHTML = `
    <div style="background: var(--cd); padding: 30px; border-radius: 16px; max-width: 400px; width: 90%; box-shadow: var(--shadow-hover);">
      <h2 style="margin: 0 0 20px 0; color: var(--ac);">Nouveau profil</h2>
      <input type="text" id="new-profile-name" placeholder="Ton nom..." 
        style="width: 100%; padding: 12px; border: 2px solid var(--ln); border-radius: 10px; font-size: 1rem; margin-bottom: 20px;"
        onkeypress="if(event.key==='Enter') window.validateNewProfile()">
      <div style="display: flex; gap: 10px;">
        <button class="sec" style="flex: 1;" onclick="window.closeModal()">Annuler</button>
        <button class="btn-primary" style="flex: 1;" onclick="window.validateNewProfile()">Créer</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  document.getElementById('new-profile-name').focus();
}

window.validateNewProfile = async function() {
  const name = document.getElementById('new-profile-name')?.value?.trim();
  if (!name) {
    alert("Entre un nom !");
    return;
  }
  
  const newUser = {
    id: "user_" + Date.now(),
    name: name,
    xp: 0,
    completed: {},
    createdAt: new Date().toISOString()
  };
  
  await window.saveUser(newUser);
  window.closeModal();
  window.loginUser(newUser.id);
}

window.closeModal = function() {
  const modal = document.getElementById('modal-new-profile');
  if (modal) modal.remove();
}

window.loginUser = async function(id) {
  CURRENT_USER = await window.getUser(id);
  if (!CURRENT_USER) return;
  
  // Mettre à jour l'état local
  STATE.xp = CURRENT_USER.xp || 0;
  STATE.completed = CURRENT_USER.completed || {};
  
  window.showHome();
}

// --- 2. ACCUEIL (L'ARBRE) ---
window.showHome = function() {
  if (!CURRENT_USER) {
    window.showProfileSelector();
    return;
  }

   let html = `<header>
    <h1>DALF Lab</h1>
    <div style="display:flex; gap:10px; align-items:center;">
      <div class="xp">⭐ ${STATE.xp} XP</div>
      <button class="sec" onclick="window.showDashboard()" style="font-size:0.8rem; padding:5px 10px;">📊 Stats</button>
      <button class="sec" onclick="window.logout()" style="font-size:0.8rem; padding:5px 10px;">👤 Profil</button>
    </div>
  </header>`;
  
  DATA.themes.forEach(theme => {
    // Manuel
    const manuelConteneurs = theme.parties?.manuel?.conteneurs || [];
    manuelConteneurs.forEach(conteneur => {
      const sections = conteneur.sections || [];
      if (sections.length === 0) return;
      
      html += `<div class="unit-card">
        <div class="unit-header">
          <div><h2 class="unit-title">Thème ${theme.theme} - ${conteneur.titre || 'Conteneur ' + conteneur.lettre}</h2>
          <span class="unit-subtitle">${sections.length} sections</span></div>
        </div><div class="path-grid">`;
      
      sections.forEach((section, idx) => {
        const id = `T${theme.theme}-${conteneur.lettre}-${idx}`;
        const isDone = STATE.completed[id];
        const typeStr = (section.type || "leçon").toLowerCase();
        
        let icon = "📖";
        if (typeStr.includes("orale") || typeStr.includes("audiovisuelle")) icon = "🎧";
        if (typeStr.includes("ecrite")) icon = "✍️";
        
        let label = typeStr.split('_')[0];
        if (label.length > 10) label = label.substring(0, 10) + "...";
        
        html += `<div class="path-bubble ${isDone ? 'completed' : ''}" 
          onclick="window.startLesson('${theme.theme}', '${conteneur.lettre}', ${idx}, 'manuel')">
          <span class="icon">${icon}</span>${label}
        </div>`;
      });
      html += `</div></div>`;
    });

    // Cahier
    const cahierSections = theme.parties?.cahier?.sections || [];
    if (cahierSections.length > 0) {
      html += `<div class="unit-card" style="border-left: 6px solid #d97706;">
        <div class="unit-header">
          <div><h2 class="unit-title">Thème ${theme.theme} - Cahier</h2>
          <span class="unit-subtitle">${cahierSections.length} niveaux</span></div>
        </div><div class="path-grid">`;
      
      cahierSections.forEach((section, idx) => {
        const id = `T${theme.theme}-cahier-${idx}`;
        const isDone = STATE.completed[id];
        const typeStr = (section.type || "leçon").toLowerCase();
        
        let icon = "🃏";
        if (typeStr === "grammaire") icon = "📝";
        else if (typeStr === "a_batons_rompus") icon = "🗣️";
        else if (typeStr === "comprehension_orale") icon = "🎧";
        else if (typeStr === "comprehension_ecrite") icon = "📖";
        else if (typeStr === "production_orale") icon = "🗣️";
        else if (typeStr === "quiz_revision") icon = "🏆";
        else if (typeStr === "exercices_livre") icon = "📚";
        
        let label = section.titre || typeStr.split('_')[0];
        if (label.length > 12) label = label.substring(0, 12) + "...";
        
        let style = isDone ? '' : 'background: #d97706; border-color: #fef3c7; box-shadow: 0 4px 0 #92400e;';
        
        html += `<div class="path-bubble ${isDone ? 'completed' : ''}" style="${style}"
          onclick="window.startLesson('${theme.theme}', 'cahier', ${idx}, 'cahier')">
          <span class="icon">${icon}</span>${label}
        </div>`;
      });
      html += `</div></div>`;
    }
  });
  html += `</div></main>`;
  app.innerHTML = html;
}

// --- DASHBOARD DE PROGRESSION ---
window.showDashboard = async function() {
  const answers = await window.getUserAnswers(CURRENT_USER.id);
  
  // Calculer les stats
  const totalQuestions = answers.length;
  const correctAnswers = answers.filter(a => a.isCorrect).length;
  const successRate = totalQuestions > 0 
    ? Math.round((correctAnswers / totalQuestions) * 100) 
    : 0;
  
  // Compter les leçons complétées par thème
  const themesProgress = {};
  DATA.themes.forEach(t => {
    themesProgress[t.theme] = { 
      total: 0, 
      done: 0, 
      titre: t.titre || `Thème ${t.theme}`
    };
  });
  
  // Manuel
  DATA.themes.forEach(theme => {
    const manuel = theme.parties?.manuel?.conteneurs || [];
    manuel.forEach(c => {
      c.sections?.forEach((s, idx) => {
        const id = `T${theme.theme}-${c.lettre}-${idx}`;
        themesProgress[theme.theme].total++;
        if (STATE.completed[id]) themesProgress[theme.theme].done++;
      });
    });
    // Cahier
    const cahier = theme.parties?.cahier?.sections || [];
    cahier.forEach((s, idx) => {
      const id = `T${theme.theme}-cahier-${idx}`;
      themesProgress[theme.theme].total++;
      if (STATE.completed[id]) themesProgress[theme.theme].done++;
    });
  });
  
  let html = `<header>
    <h1>DALF Lab</h1>
    <div style="display:flex; gap:10px; align-items:center;">
      <div class="xp">⭐ ${STATE.xp} XP</div>
      <button class="sec" onclick="window.showHome()" style="font-size:0.8rem; padding:5px 10px;">← Retour</button>
    </div>
  </header>
  <main style="max-width:800px; margin:0 auto; padding:20px;">
    <h2 style="color:var(--ac);">📊 Tableau de bord — ${window.escapeHtml(CURRENT_USER.name)}</h2>
        <div style="display:flex; gap:10px; margin-bottom:20px;">
      <button class="btn-primary" onclick="window.exportData()">💾 Exporter mes données</button>
      <button class="sec" onclick="document.getElementById('import-file').click()" style="padding:15px;">📂 Importer</button>
      <input type="file" id="import-file" accept=".json" style="display:none;" onchange="window.importData(event)">
    </div>
    
    <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:15px; margin:30px 0;">
      <div class="unit-card" style="text-align:center; padding:20px;">
        <div style="font-size:2.5rem;">⭐</div>
        <h3 style="margin:10px 0;">${STATE.xp} XP</h3>
        <p style="color:var(--mu); margin:0; font-size:0.85rem;">Total XP</p>
      </div>
      <div class="unit-card" style="text-align:center; padding:20px;">
        <div style="font-size:2.5rem;">✅</div>
        <h3 style="margin:10px 0;">${totalQuestions}</h3>
        <p style="color:var(--mu); margin:0; font-size:0.85rem;">Questions répondues</p>
      </div>
      <div class="unit-card" style="text-align:center; padding:20px;">
        <div style="font-size:2.5rem;">🎯</div>
        <h3 style="margin:10px 0;">${successRate}%</h3>
        <p style="color:var(--mu); margin:0; font-size:0.85rem;">Taux de réussite</p>
      </div>
    </div>
    
    <h3 style="margin-top:30px;">Progression par thème</h3>
    <div style="display:flex; flex-direction:column; gap:12px; margin-top:15px;">`;
  
  Object.entries(themesProgress).forEach(([num, data]) => {
    const pct = data.total > 0 ? Math.round((data.done / data.total) * 100) : 0;
    html += `<div class="unit-card" style="padding:15px;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
        <strong>Thème ${num} — ${window.escapeHtml(data.titre)}</strong>
        <span style="color:var(--mu); font-size:0.85rem;">${data.done}/${data.total} sections</span>
      </div>
      <div style="height:8px; background:var(--ln); border-radius:4px; overflow:hidden;">
        <div style="height:100%; width:${pct}%; background:var(--ok); border-radius:4px; transition:width 0.3s;"></div>
      </div>
    </div>`;
  });
  
  html += `</div></main>`;
  app.innerHTML = html;
}

window.logout = function() {
  CURRENT_USER = null;
  window.showProfileSelector();
}

// --- 3. DÉMARRAGE DE LA LEÇON ---
window.startLesson = function(themeId, conteneurLettre, sectionIdx, partie) {
  const theme = DATA.themes.find(t => t.theme == themeId);
  let section;

  if (partie === "manuel") {
    const conteneur = theme.parties.manuel.conteneurs.find(c => c.lettre === conteneurLettre);
    section = conteneur.sections[sectionIdx];
    window.currentLessonId = `T${themeId}-${conteneurLettre}-${sectionIdx}`;
  } else {
    section = theme.parties.cahier.sections[sectionIdx];
    window.currentLessonId = `T${themeId}-cahier-${sectionIdx}`;
  }

  currentLesson = section;
  const typeStr = (section.type || "leçon").toLowerCase().trim();

  if (section.flashcards && section.flashcards.length > 0) {
    currentFlashcardIndex = 0;
    window.renderFlashcards(section);
    return;
  }

  if (typeStr === "grammaire") {
    window.grammaireState = { etape: "echauffement" };
    window.renderGrammaire();
    return;
  }

  if (typeStr === "production_ecrite") {
    window.renderProductionEcrite();
    return;
  }

  if (typeStr === "production_orale") {
    window.renderProductionOrale();
    return;
  }

  if (typeStr === "exercices_livre") {
    window.renderExercicesLivre(section);
    return;
  }

  validQuestions = (section.questions || []).filter(q => 
    q.texte && q.texte.trim() !== "" && q.texte.toLowerCase() !== "undefined"
  );

  if (validQuestions.length === 0) {
    alert("Cette section ne contient aucune question valide.");
    window.showHome();
    return;
  }
  currentQuestionIndex = 0;
  currentScore = 0;
  window.renderQuestion();
}

// --- 4. MOTEUR DE QUESTION (QCM) ---
window.renderQuestion = function() {
  if (currentQuestionIndex >= validQuestions.length) {
    window.completeLesson();
    return;
  }

  const q = validQuestions[currentQuestionIndex];
  const total = validQuestions.length;
  const progress = (currentQuestionIndex / total) * 100;

  let html = `<div class="player-screen">
    <div class="progress-bar"><i style="width:${progress}%"></i></div>
    <button class="sec" onclick="window.showHome()" style="align-self:flex-start; margin-bottom:20px;">✕ Quitter</button>`;

  if (currentLesson.texte_lecture && currentLesson.texte_lecture.trim() !== "") {
    html += `<div style="background:var(--cd); padding:15px; border-radius:8px; border:1px solid var(--ln); margin-bottom:20px; max-height:200px; overflow-y:auto;">
      <p style="font-size:0.9rem; margin:0; font-family:Georgia, serif;">${window.escapeHtml(currentLesson.texte_lecture)}</p>
    </div>`;
  }

  if (currentLesson.video_url && currentLesson.video_url.trim() !== "") {
    html += `<div style="background:var(--cd); padding:15px; border-radius:8px; border:1px solid var(--ln); margin-bottom:20px;">
      <p style="font-size:0.9rem; margin:0 0 10px 0;"><b>🎬 Regardez la vidéo :</b></p>
      <div style="position:relative; padding-bottom:56.25%; height:0; overflow:hidden; border-radius:8px;">
        <iframe src="${currentLesson.video_url}" 
          style="position:absolute; top:0; left:0; width:100%; height:100%; border:0;"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowfullscreen></iframe>
      </div>
    </div>`;
  }

  if (currentLesson.audio && currentLesson.audio.trim() !== "" && currentLesson.audio !== "Non spécifié") {
    html += `<div style="background:var(--cd); padding:15px; border-radius:8px; border:1px solid var(--ln); margin-bottom:20px;">
      <p style="font-size:0.9rem; margin:0 0 10px 0;"><b>🎧 Écoutez l'audio :</b></p>
      <audio controls style="width:100%;">
        <source src="audios/${currentLesson.audio}" type="audio/mpeg">
      </audio>
    </div>`;
  }
  html += `<div class="question-text">${currentQuestionIndex + 1}. ${window.escapeHtml(q.texte)}</div>`;

  if (q.choix && q.choix.length > 0) {
    html += `<div class="options-grid">
      ${q.choix.map((c, j) => `<div class="option-btn" id="opt-${j}" onclick="window.selectOption(${j})">${window.escapeHtml(c)}</div>`).join('')}
    </div>`;
  } else {
    let indices = "";
    if (q.indices && q.indices.length > 0) {
       indices = `<div style="background:#fffaf0; padding:15px; border-radius:8px; margin-bottom:15px; border-left:4px solid #d97706;">
          <p style="margin:0 0 5px 0; font-weight:bold; color:#b45309;">💡 Indices pour vous aider :</p>
          <ul style="margin:0; padding-left:20px; font-size:0.9rem;">${q.indices.map(i => `<li>${window.escapeHtml(i)}</li>`).join('')}</ul>
       </div>`;
    }
    html += `${indices}
    <textarea id="open-textarea" class="editor-area" placeholder="Rédigez votre réponse, vos idées ou vos arguments ici..."></textarea>`;
  }

  html += `<div id="feedback" style="min-height: 60px; margin-top:20px;"></div>
    <button id="btn-action" class="btn-primary" onclick="window.checkAnswer()">Vérifier</button>
  </div>`;

  app.innerHTML = html;
  currentSelection = null;
}

window.selectOption = function(index) {
  currentSelection = index;
  document.querySelectorAll('.option-btn').forEach(b => b.classList.remove('selected'));
  document.getElementById(`opt-${index}`).classList.add('selected');
}

// --- 5. VÉRIFICATION DE LA RÉPONSE ---
window.checkAnswer = function() {
  const q = validQuestions[currentQuestionIndex];
  const btn = document.getElementById("btn-action");
  const fb = document.getElementById("feedback");

  if (btn.textContent === "Continuer") {
    currentQuestionIndex++;
    window.renderQuestion();
    return;
  }

  if (q.choix && q.choix.length > 0) {
    // QCM
    if (currentSelection === null) return; 
    const isCorrect = (currentSelection === q.bonne);
    
    document.querySelectorAll('.option-btn').forEach((b, i) => {
      b.style.pointerEvents = "none";
      if (i === q.bonne) b.classList.add("correct");
      else if (i === currentSelection) b.classList.add("incorrect");
    });

    if (isCorrect) {
      currentScore++;
      fb.innerHTML = `<div class="fb g">✅ Excellent !</div>`;
    } else {
      fb.innerHTML = `<div class="fb b">❌ La bonne réponse était : ${window.escapeHtml(q.choix[q.bonne])}</div>`;
    }
    
    // 💾 Sauvegarder dans IndexedDB
    if (CURRENT_USER) {
      window.saveAnswer(CURRENT_USER.id, window.currentLessonId, currentQuestionIndex, {
        isCorrect: isCorrect,
        userChoice: currentSelection,
        questionText: q.texte
      });
    }
  } else {
    // Question ouverte
    const reponseUser = document.getElementById("open-textarea")?.value || "";
    
    if (q.corrige_ia) {
      fb.innerHTML = `
        <div style="background:var(--ac-light); padding:15px; border-radius:8px; margin-bottom:15px;">
          <p style="margin:0 0 5px 0; font-weight:bold; color:var(--ac);">🤖 Proposition de correction :</p>
          <p style="margin:0; font-size:0.95rem; line-height:1.6;">${window.escapeHtml(q.corrige_ia)}</p>
        </div>
        <div class="fb g" style="background:#d1fae5; padding:10px; border-radius:8px; font-weight:bold; color:#047857;">✅ Réponse enregistrée.</div>
      `;
    } else {
      fb.innerHTML = `<div class="fb g">✅ Réponse enregistrée. (Correction à venir).</div>`;
    }
    
    // 💾 Sauvegarder la réponse ouverte
    if (CURRENT_USER) {
      window.saveAnswer(CURRENT_USER.id, window.currentLessonId, currentQuestionIndex, {
        isCorrect: null,
        userChoice: null,
        userText: reponseUser,
        questionText: q.texte
      });
    }
  }

  btn.textContent = "Continuer";
};
// --- 6. FLASHCARDS (Moteur simplifié) ---
window.renderFlashcards = function(section) {
  const cards = section.flashcards;
  if (!cards || cards.length === 0) {
    alert("Aucune flashcard générée.");
    window.showHome();
    return;
  }

  if (currentFlashcardIndex >= cards.length) {
    window.completeLesson();
    return;
  }

  const card = cards[currentFlashcardIndex];
  const progress = (currentFlashcardIndex / cards.length) * 100;

  app.innerHTML = `<div class="player-screen">
    <div class="progress-bar"><i style="width:${progress}%"></i></div>
    <button class="sec" onclick="window.showHome()" style="align-self:flex-start; margin-bottom:20px;">✕ Quitter</button>
    <h2 style="margin-top:20px;">🃏 ${window.escapeHtml(section.titre || 'Flashcards')}</h2>
    <p style="text-align:center; color:var(--mu);">Carte ${currentFlashcardIndex + 1} sur ${cards.length}</p>
    
    <div id="flashcard" class="flashcard" onclick="window.flipCard(this)">
      <div class="front">
        <div>
          <p style="font-size:1rem; color:var(--mu); margin-bottom:10px;">${window.escapeHtml(card.categorie || "")}</p>
          ${card.image_url ? `<img class="card-image" src="${card.image_url}" alt="${window.escapeHtml(card.recto)}" onerror="this.style.display='none'">` : ""}
          <p style="font-size:2rem; margin: 8px 0;">${window.escapeHtml(card.recto)}</p>
          <p style="font-size:0.8rem; color:var(--mu); margin-top:16px;">(Cliquez pour retourner)</p>
        </div>
      </div>
      <div class="back">
        <div>
          <p style="font-size:1.5rem; color:white;">${window.escapeHtml(card.verso)}</p>
        </div>
      </div>
    </div>

    <button id="btn-next-card" class="btn-primary" style="display:none; margin-top:20px;" onclick="window.nextCard()">Carte suivante</button>
  </div>`;
}

window.flipCard = function(el) {
  el.classList.toggle("flipped");
  document.getElementById("btn-next-card").style.display = "block";
}

window.nextCard = function() {
  currentFlashcardIndex++;
  window.renderFlashcards(currentLesson);
}

// --- 7. GRAMMAIRE (Simplifié) ---
window.renderGrammaire = function() {
  const g = currentLesson;
  const etape = window.grammaireState.etape;

  const etapes = ["echauffement", "fonctionnement", "entrainement"];
  const labels = { echauffement: "1. Échauffement", fonctionnement: "2. Règle", entrainement: "3. Entraînement" };
  const idxEtape = etapes.indexOf(etape);
  const progress = ((idxEtape + 1) / etapes.length) * 100;

  let contenu = "";

  if (etape === "echauffement") {
    const e = g.echauffement;
    let texte = typeof e === "string" ? e : (e?.consigne || e?.texte || "");
    contenu = `<h2>🔥 Échauffement</h2><p>Notion : <b>${window.escapeHtml(g.notion || "")}</b></p>
      ${texte ? `<div style="background:var(--cd); padding:15px; border-radius:10px; border:1px solid var(--ln);">${window.escapeHtml(texte)}</div>` : ""}`;
  }

  if (etape === "fonctionnement") {
    const f = g.fonctionnement;
    let texte = typeof f === "string" ? f : (f?.regle || f?.texte || "");
    contenu = `<h2>📝 Règle de grammaire</h2><p>Notion : <b>${window.escapeHtml(g.notion || "")}</b></p>
      ${texte ? `<div style="background:var(--ac-light); padding:15px; border-radius:10px; border-left:4px solid var(--ac);">${window.escapeHtml(texte)}</div>` : ""}`;
  }

  if (etape === "entrainement") {
    if (g.exercices_qcm && g.exercices_qcm.length > 0) {
      validQuestions = g.exercices_qcm;
      currentQuestionIndex = 0; currentScore = 0; window.renderQuestion(); return;
    }
    if (g.questions && g.questions.length > 0) {
      validQuestions = g.questions;
      currentQuestionIndex = 0; currentScore = 0; window.renderQuestion(); return;
    }
    contenu = `<h2>🎯 Entraînement</h2><p style="color:var(--mu);">Exercices à venir.</p>`;
  }

  let btnLabel = etape === "entrainement" ? "Terminer" : "Suivant";
  let btnAction = etape === "entrainement" ? "window.completeLesson()" : "window.grammaireNext()";

  app.innerHTML = `<div class="player-screen">
    <div class="progress-bar"><i style="width:${progress}%"></i></div>
    <div style="display:flex; justify-content:space-between; margin-bottom:20px;">
      <button class="sec" onclick="window.showHome()">✕ Quitter</button>
      <span style="color:var(--mu);">${labels[etape]}</span>
    </div>
    ${contenu}
    <button class="btn-primary" style="margin-top:30px;" onclick="${btnAction}">${btnLabel}</button>
  </div>`;
};

window.grammaireNext = function() {
  const etapes = ["echauffement", "fonctionnement", "entrainement"];
  const idx = etapes.indexOf(window.grammaireState.etape);
  if (idx < etapes.length - 1) {
    window.grammaireState.etape = etapes[idx + 1];
    window.renderGrammaire();
  }
};

// --- 8. PRODUCTION ÉCRITE ---
window.renderProductionEcrite = function() {
  const p = currentLesson;
  const storageKey = `prod_${window.currentLessonId}`;
  const saved = localStorage.getItem(storageKey) || "";

  app.innerHTML = `<div class="player-screen">
    <div class="progress-bar"><i style="width:50%"></i></div>
    <div style="display:flex; justify-content:space-between; margin-bottom:20px;">
      <button class="sec" onclick="window.showHome()">✕ Quitter</button>
      <span style="color:var(--mu);">✍️ Production écrite</span>
    </div>
    <h2>✍️ ${window.escapeHtml(p.titre || "Production écrite")}</h2>
    <div style="background:var(--cd); padding:15px; border-radius:10px; border-left:4px solid var(--ac); margin:20px 0;">
      <p style="margin:0 0 6px 0; font-weight:bold;">Consigne</p>
      <p style="margin:0;">${window.escapeHtml(p.consigne || "")}</p>
    </div>
    <textarea id="prod-textarea" class="editor-area" style="min-height:280px;"
      placeholder="Rédigez votre texte ici..." oninput="window.saveProduction()">${window.escapeHtml(saved)}</textarea>
    <p id="prod-status" style="color:var(--mu); font-size:0.85rem; text-align:right;">${saved ? "💾 Brouillon restauré" : ""}</p>
    <button class="btn-primary" onclick="window.completeLesson()">Terminer</button>
  </div>`;
};

window.saveProduction = function() {
  const ta = document.getElementById("prod-textarea");
  if (!ta) return;
  localStorage.setItem(`prod_${window.currentLessonId}`, ta.value);
  const status = document.getElementById("prod-status");
  if (status) status.textContent = "💾 Enregistré à " + new Date().toLocaleTimeString();
};

// --- 9. PRODUCTION ORALE ---
window.renderProductionOrale = function() {
  const p = currentLesson;
  app.innerHTML = `<div class="player-screen">
    <div class="progress-bar"><i style="width:100%"></i></div>
    <div style="display:flex; justify-content:space-between; margin-bottom:20px;">
      <button class="sec" onclick="window.showHome()">✕ Quitter</button>
      <span style="color:var(--mu);">🗣️ Production orale</span>
    </div>
    <h2>🗣️ ${window.escapeHtml(p.titre || "Production orale")}</h2>
    <div style="background:var(--cd); padding:15px; border-radius:10px; border-left:4px solid #d97706; margin:20px 0;">
      <p style="margin:0 0 6px 0; font-weight:bold;">Consigne</p>
      <p style="margin:0;">${window.escapeHtml(p.consigne || "Préparez votre intervention.")}</p>
    </div>
    <div style="text-align:center; margin:30px 0;">
      <div id="timer-display" style="font-size:4rem; font-weight:bold; color:var(--ac);">00:00</div>
      <p style="color:var(--mu);">Temps de préparation</p>
      <button id="btn-timer" class="btn-primary" style="max-width:200px; margin:15px auto;" onclick="window.toggleTimer()">Démarrer</button>
    </div>
    <button class="btn-primary" onclick="window.completeLesson()">Terminer</button>
  </div>`;
  window.timerState = { active: false, seconds: 0, interval: null };
};

window.toggleTimer = function() {
  const btn = document.getElementById("btn-timer");
  const display = document.getElementById("timer-display");
  if (window.timerState.active) {
    clearInterval(window.timerState.interval);
    window.timerState.active = false;
    btn.textContent = "Reprendre";
  } else {
    window.timerState.active = true;
    btn.textContent = "Pause";
    window.timerState.interval = setInterval(() => {
      window.timerState.seconds++;
      const m = String(Math.floor(window.timerState.seconds / 60)).padStart(2, '0');
      const s = String(window.timerState.seconds % 60).padStart(2, '0');
      display.textContent = `${m}:${s}`;
    }, 1000);
  }
};

// --- 10. EXERCICES DU LIVRE ---
window.renderExercicesLivre = function(section) {
  const exercices = section.exercices || [];
  let html = `<div class="player-screen">
    <div class="progress-bar"><i style="width:100%"></i></div>
    <button class="sec" onclick="window.showHome()" style="margin-bottom:20px;">✕ Quitter</button>
    <h2>📚 ${window.escapeHtml(section.titre)}</h2>
    <p style="color:var(--mu);">${window.escapeHtml(section.description || "")}</p>`;
  
  if (exercices.length === 0) {
    html += `<p style="color:var(--mu);">Aucun exercice.</p>`;
  } else {
    html += `<div style="display:flex; flex-direction:column; gap:12px; margin-top:20px;">`;
    exercices.forEach((ex) => {
      html += `<div style="background:var(--cd); padding:15px; border-radius:10px; border:1px solid var(--ln); border-left:4px solid var(--ac);">
        <p style="margin:0 0 6px 0; font-weight:bold; color:var(--ac);">Exercice ${ex.id} — ${ex.type}</p>
        <p style="margin:0;">${window.escapeHtml(ex.consigne)}</p>
      </div>`;
    });
    html += `</div>`;
  }
  html += `<button class="btn-primary" style="margin-top:30px;" onclick="window.completeLesson()">Terminer</button></div>`;
  app.innerHTML = html;
};

// --- 11. FIN DE LEÇON (Sauvegarde IndexedDB) ---
window.completeLesson = async function() {
  currentFlashcardIndex = 0;

  let gainedXP = 20;
  let messageResultat = "Section complétée !";

  const isQcmLesson = currentLesson 
    && currentLesson.type !== "vocabulaire" 
    && currentLesson.type !== "grammaire" 
    && currentLesson.type !== "production_ecrite"
    && currentLesson.type !== "production_orale";

  if (isQcmLesson) {
    const qcmCount = validQuestions.filter(q => q.choix && q.choix.length > 0).length;
    if (qcmCount > 0) {
      gainedXP = currentScore * 10;
      messageResultat = `Tu as eu ${currentScore} bonne(s) réponse(s) sur ${qcmCount} QCM.`;
    }
  }

  STATE.xp += gainedXP;
  STATE.completed[window.currentLessonId] = true;

  // Sauvegarde dans IndexedDB (via db.js)
  if (CURRENT_USER) {
    CURRENT_USER.xp = STATE.xp;
    CURRENT_USER.completed = STATE.completed;
    await window.saveUser(CURRENT_USER);
  }

  // (Optionnel) Sauvegarde dans localStorage pour compatibilité
  localStorage.setItem("xp", STATE.xp);
  localStorage.setItem("completed", JSON.stringify(STATE.completed));

  app.innerHTML = `<div class="player-screen" style="text-align:center; justify-content:center;">
    <h1 style="font-size:4rem; margin:0;">🎉</h1>
    <h2>Leçon terminée !</h2>
    <p>${messageResultat}</p>
    <p style="color:var(--ac); font-weight:bold; font-size:1.2rem;">+${gainedXP} XP</p>
    <button class="btn-primary" style="margin-top:30px;" onclick="window.showHome()">Retour à l'accueil</button>
  </div>`;
}

// --- EXPORT / IMPORT ---
window.exportData = async function() {
  try {
    const data = await window.exportUserData(CURRENT_USER.id);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement("a");
    a.href = url;
    a.download = `dalf-lab_${CURRENT_USER.name}_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    alert("✅ Sauvegarde téléchargée !");
  } catch (e) {
    alert("❌ Erreur lors de l'export : " + e.message);
  }
}

window.importData = async function(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = async (e) => {
    try {
      const data = JSON.parse(e.target.result);
      
      if (!data.user || !data.user.name) {
        alert("❌ Fichier invalide.");
        return;
      }
      
      const confirmImport = confirm(
        `Importer le profil "${data.user.name}" ?\n` +
        `Cela va écraser les données existantes si le profil existe déjà.`
      );
      
      if (!confirmImport) return;
      
      const newId = await window.importUserData(data);
      alert("✅ Importation réussie !");
      
      // Recharger le profil
      window.loginUser(newId);
      
    } catch (err) {
      alert("❌ Erreur d'importation : " + err.message);
    }
  };
  reader.readAsText(file);
}

// Démarrage de l'application
loadData();
