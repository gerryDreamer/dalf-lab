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

// --- SYNCHRONISATION LOCALE (SIMULATION CLOUD) ---
async function checkUserData() {
  try {
    // Vérifie si le fichier de progression utilisateur existe
    const r = await fetch("user_data/progression.json");
    if (r.ok) {
      const data = await r.json();
      console.log("☁️ Progression trouvée sur le 'cloud' :", data);
      // On pourrait charger les XP/completed depuis ce fichier
    }
    else {
     console.log("ℹ️ Pas de progression cloud, on repart de zéro.");
    }
  } catch (e) {
    console.log("ℹ️ Pas de progression cloud, on repart de zéro.");
  }
}

// Appelle cette fonction au démarrage (juste après loadData())
//checkUserData();

// Sauvegarde automatique toutes les 10 minutes
setInterval(() => {
  if (CURRENT_USER) {
    console.log("⏰ Sauvegarde automatique (10 min)");
    // Ici, on appellerait l'API Google Drive (ou un endpoint local)
    // Pour l'instant, on sauvegarde dans localStorage
    localStorage.setItem("xp", STATE.xp);
    localStorage.setItem("completed", JSON.stringify(STATE.completed));
  }
}, 10 * 60 * 1000); // 10 minutes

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
    
    // Thème 3
const r3 = await fetch("data/theme3.json");
let themes3 = [];
if (r3.ok) {
  const data3 = await r3.json();
  if (data3.theme) themes3 = [data3];
  else if (data3.themes) themes3 = data3.themes;
}

const r4 = await fetch("data/theme4.json");
let themes4 = [];
if (r4.ok) {
  const data4 = await r4.json();
  if (data4.theme) themes4 = [data4];
  else if (data4.themes) themes4 = data4.themes;
}
    // Fusion en mémoire (UNE SEULE FOIS, avec tous les thèmes)   
DATA = { themes: [...data1.themes, ...themes2, ...themes3, ...themes4] };
    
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
// --- 1. ACCUEIL (GRILLE DES 12 THÈMES) ---
window.showHome = function() {
  let html = `<header><h1>DALF Lab</h1><div class="xp">⭐ ${STATE.xp} XP</div></header><main>`;

  html += `<div class="themes-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px; padding: 20px 0;">`;
  
  DATA.themes.forEach(theme => {
    // On compte rapidement les sections pour l'affichage
    const manuelSections = theme.parties?.manuel?.conteneurs?.flatMap(c => c.sections || []) || [];
    const cahierSections = theme.parties?.cahier?.sections || [];
    const totalSections = manuelSections.length + cahierSections.length;

    // On vérifie si le thème a au moins une section validée
    let hasProgress = false;
    for (let i = 0; i < totalSections; i++) {
        if (STATE.completed[`T${theme.theme}-cahier-${i}`] || STATE.completed[`T${theme.theme}-A-${i}`]) { hasProgress = true; break; }
    }

    html += `
      <div class="theme-card" onclick="window.showTheme(${theme.theme})" style="background: var(--cd); border: 2px solid var(--ln); border-radius: 12px; padding: 20px; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s; display: flex; flex-direction: column; justify-content: space-between;">
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <h2 style="margin:0; color:var(--ac); font-size:1.2rem;">Thème ${theme.theme}</h2>
            ${hasProgress ? '<span style="font-size:1.2rem;">⭐</span>' : ''}
          </div>
          <p style="font-weight: bold; font-size: 1.05rem; margin-bottom: 8px; line-height:1.3;">${theme.titre}</p>
          <p style="color: var(--mu); font-size: 0.85rem; margin-bottom: 15px;">${totalSections} sections interactives</p>
        </div>
        <button class="btn-primary" style="width: 100%; padding: 10px;">Explorer</button>
      </div>
    `;
  });

  html += `</div></main>`;
  app.innerHTML = html;
};

// --- 1b. AFFICHAGE D'UN THÈME SPÉCIFIQUE ---
window.showTheme = function(themeId) {
  const theme = DATA.themes.find(t => t.theme == themeId);
  if (!theme) {
    console.error("Thème introuvable :", themeId);
    window.showHome();
    return;
  }

  let html = `<header style="display:flex; align-items:center; gap:15px; flex-wrap:wrap;">
    <button class="sec" onclick="window.showHome()" style="margin:0;">← Retour</button>
    <h1 style="margin:0; flex:1;">Thème ${theme.theme} : ${theme.titre}</h1>
    <div class="xp">⭐ ${STATE.xp} XP</div>
  </header><main><div class="unit-list">`;

  // --- PARTIE MANUEL (une carte par conteneur A, B, C) ---
  const manuelConteneurs = theme.parties?.manuel?.conteneurs || [];
  manuelConteneurs.forEach(conteneur => {
    const sections = conteneur.sections || [];
    if (sections.length === 0) return;
    
    html += `<div class="unit-card">
      <div class="unit-header">
        <div><h2 class="unit-title">${conteneur.titre || 'Conteneur ' + conteneur.lettre}</h2>
        <span class="unit-subtitle">${sections.length} sections</span></div>
      </div><div class="path-grid">`;
    
    sections.forEach((section, idx) => {
      const id = `T${theme.theme}-${conteneur.lettre}-${idx}`;
      const isDone = STATE.completed[id];
      const typeNormalized = (section.type || "leçon")
  .toLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "");
      
      let icon = "📖";
      if (typeNormalized.includes("orale") || typeNormalized.includes("audiovisuelle")) icon = "🎧";
      if (typeNormalized.includes("ecrite")) icon = "✍️";
      if (typeNormalized.includes("orale") && !typeNormalized.includes("audiovisuelle")) icon = "🗣️";
      
      //let label = typeNormalized.split('_')[0];
      let label = section.titre || typeNormalized.split('_')[0];
// Si le label est trop long, on le coupe
if (label.length > 14) label = label.substring(0, 14) + "...";

      if (label.length > 14) label = label.substring(0, 14) + "...";
      
      html += `<div class="path-bubble ${isDone ? 'completed' : ''}" 
        onclick="window.startLesson('${theme.theme}', '${conteneur.lettre}', ${idx}, 'manuel')">
        <span class="icon">${icon}</span>${label}
      </div>`;
    });
    html += `</div></div>`;
  });

  // --- PARTIE CAHIER ---
  const cahierSections = theme.parties?.cahier?.sections || [];
  if (cahierSections.length > 0) {
    html += `<div class="unit-card" style="border-left: 6px solid #d97706;">
      <div class="unit-header">
        <div><h2 class="unit-title">Cahier</h2>
        <span class="unit-subtitle">${cahierSections.length} niveaux</span></div>
      </div><div class="path-grid">`;
    
    cahierSections.forEach((section, idx) => {
      const id = `T${theme.theme}-cahier-${idx}`;
      const isDone = STATE.completed[id];
      const typeNormalized = (section.type || "leçon")
  .toLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "");
      
      let icon = "🃏";
      if (typeNormalized === "grammaire") icon = "📝";
      else if (typeNormalized === "a_batons_rompus") icon = "🗣️";
      else if (typeNormalized === "comprehension_orale") icon = "🎧";
      else if (typeNormalized === "comprehension_ecrite") icon = "📖";
      else if (typeNormalized === "production_orale") icon = "🗣️";
      else if (typeNormalized === "quiz_revision") icon = "🏆";
      
      let label = section.titre || typeNormalized.split('_')[0];
      if (label.length > 16) label = label.substring(0, 16) + "...";
      
      let style = isDone ? '' : 'background: #d97706; border-color: #fef3c7; box-shadow: 0 4px 0 #92400e;';
      
      html += `<div class="path-bubble ${isDone ? 'completed' : ''}" style="${style}"
        onclick="window.startLesson('${theme.theme}', 'cahier', ${idx}, 'cahier')">
        <span class="icon">${icon}</span>${label}
      </div>`;
    });
    html += `</div></div>`;
  }

  html += `</div></main>`;
  app.innerHTML = html;
};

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
      <button class="sec" onclick="window.showTheme(window.currentThemeId)" style="font-size:0.8rem; padding:5px 10px;">← Retour</button>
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
  window.currentThemeId = themeId; //memoriser les themes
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
  // Normalise les types avec accent ou tiret
const typeNormalized = (section.type || "")
  .toLowerCase()
  .trim()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/-/g, "_");

  if (section.flashcards && section.flashcards.length > 0) {
    currentFlashcardIndex = 0;
    window.renderFlashcards(section);
    return;
  }

  if (typeNormalized === "grammaire") {
    window.grammaireState = { etape: "echauffement" };
    window.renderGrammaire();
    return;
  }

  if (typeNormalized === "production_ecrite") {
    window.renderProductionEcrite();
    return;
  }

  if (typeNormalized === "production_orale") {
    window.renderProductionOrale();
    return;
  }

  if (typeNormalized === "exercices_livre") {
    window.renderExercicesLivre(section);
    return;
  }
  
  // --- CAS 6 : Exercices du cahier (nouveau format) ---
if (typeNormalized === "exercices_cahier" || typeNormalized === "exercices_generes") {
  window.renderExercicesCahier(section);
  return;
}

// --- CAS 6 : Compréhension audiovisuelle (vidéo YouTube) ---
if (typeNormalized === "comprehension_audiovisuelle") {
  // On laisse tomber dans le QCM par défaut, mais on s'assure que les questions sont valides
  validQuestions = (section.questions || []).filter(q => 
    q.texte && q.texte.trim() !== "" && q.texte.toLowerCase() !== "undefined"
  );
  if (validQuestions.length > 0) {
    currentQuestionIndex = 0;
    currentScore = 0;
    window.renderQuestion();
    return;
  }
}

// --- CAS 7 : À bâtons rompus (texte seul) ---
if (typeNormalized === "a_batons_rompus" && (!section.questions || section.questions.length === 0)) {
  let html = `<div class="player-screen">
    <div class="progress-bar"><i style="width:100%"></i></div>
    <button class="sec" onclick="window.showTheme(window.currentThemeId)" style="margin-bottom:20px;">✕ Quitter</button>
    <h2>📖 ${window.escapeHtml(section.titre || "À bâtons rompus")}</h2>
    <div style="background:var(--cd); padding:20px; border-radius:10px; margin-top:20px; line-height:1.7; font-size:1.1rem;">
      ${window.escapeHtml(section.texte || "")}
    </div>
    <button class="btn-primary" style="margin-top:30px;" onclick="window.completeLesson()">Terminer</button>
  </div>`;
  app.innerHTML = html;
  return;
}

// --- CAS 8 : Sections textuelles (information, strategies, mediation) ---
if (typeNormalized === "information" || typeNormalized === "strategies" || typeNormalized === "mediation") {
  let html = `<div class="player-screen">
    <div class="progress-bar"><i style="width:100%"></i></div>
    <button class="sec" onclick="window.showTheme(window.currentThemeId)" style="margin-bottom:20px;">✕ Quitter</button>
    <h2>📖 ${window.escapeHtml(section.titre || "")}</h2>
    <div style="background:var(--cd); padding:20px; border-radius:10px; margin-top:20px; line-height:1.7; white-space:pre-wrap;">
      ${section.texte ? `<p>${window.escapeHtml(section.texte)}</p>` : ""}
      ${section.objectif ? `<p><b>Objectif :</b> ${window.escapeHtml(section.objectif)}</p>` : ""}
      ${section.situation ? `<p><b>Situation :</b> ${window.escapeHtml(section.situation)}</p>` : ""}
      ${section.objectifs ? `<p><b>Objectifs :</b></p><ul>${section.objectifs.map(o => `<li>${window.escapeHtml(o)}</li>`).join('')}</ul>` : ""}
      ${section.exercices ? section.exercices.map(ex => `
        <div style="margin-top:15px; border-top:1px solid var(--ln); padding-top:10px;">
          <b>${window.escapeHtml(ex.titre || "Exercice")}</b>
          <p>${window.escapeHtml(ex.consigne || "")}</p>
          ${ex.expressions ? `<ul>${ex.expressions.map(e => `<li>${window.escapeHtml(e)}</li>`).join('')}</ul>` : ""}
        </div>
      `).join('') : ""}
    </div>
    <button class="btn-primary" style="margin-top:30px;" onclick="window.completeLesson()">Terminer</button>
  </div>`;
  app.innerHTML = html;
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
    <button class="sec" onclick="window.showTheme(window.currentThemeId)" style="align-self:flex-start; margin-bottom:20px;">✕ Quitter</button>`;

  if (currentLesson.texte_lecture && currentLesson.texte_lecture.trim() !== "") {
    html += `<div style="background:var(--cd); padding:20px; border-radius:8px; border:1px solid var(--ln); margin-bottom:20px; max-height:400px; overflow-y:auto; line-height:1.7;">
  <p style="font-size:1rem; margin:0; font-family:Georgia, serif; white-space:pre-wrap;">${window.escapeHtml(currentLesson.texte_lecture)}</p>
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
    <button class="sec" onclick="window.showTheme(window.currentThemeId)" style="align-self:flex-start; margin-bottom:20px;">✕ Quitter</button>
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

  // ÉTAPE 1 : ÉCHAUFFEMENT
  if (etape === "echauffement") {
    const e = g.echauffement;
    let texte = typeof e === "string" ? e : (e?.consigne || e?.texte || "");
    // Amélioration : on ajoute des retours à la ligne pour aérer
    texte = texte.replace(/\n/g, '<br>');
    contenu = `<h2>🔥 Échauffement</h2><p>Notion : <b>${window.escapeHtml(g.notion || "")}</b></p>
      ${texte ? `<div style="background:var(--cd); padding:15px; border-radius:10px; border:1px solid var(--ln); line-height:1.8;">${texte}</div>` : ""}`;
  }

  // ÉTAPE 2 : FONCTIONNEMENT
  if (etape === "fonctionnement") {
    const f = g.fonctionnement;
    let texte = typeof f === "string" ? f : (f?.regle || f?.texte || "");
    texte = texte.replace(/\n/g, '<br>');
    contenu = `<h2>📝 Règle de grammaire</h2><p>Notion : <b>${window.escapeHtml(g.notion || "")}</b></p>
      ${texte ? `<div style="background:var(--ac-light); padding:15px; border-radius:10px; border-left:4px solid var(--ac); line-height:1.8;">${texte}</div>` : ""}`;
  }

  // ÉTAPE 3 : ENTRAÎNEMENT (ou Production orale s'il n'y a pas de QCM)
  if (etape === "entrainement") {
    if (g.exercices_qcm && g.exercices_qcm.length > 0) {
      validQuestions = g.exercices_qcm;
      currentQuestionIndex = 0; currentScore = 0; window.renderQuestion(); return;
    }
    if (g.questions && g.questions.length > 0) {
      validQuestions = g.questions;
      currentQuestionIndex = 0; currentScore = 0; window.renderQuestion(); return;
    }
    // S'il n'y a pas de QCM, on affiche la production orale (si elle existe) ou un message
    if (g.production_orale) {
      contenu = `<h2>🎯 Entraînement</h2><p>${window.escapeHtml(g.production_orale)}</p>`;
    } else {
      contenu = `<h2>🎯 Entraînement</h2><p style="color:var(--mu);">Exercices à venir.</p>`;
    }
  }

  let btnLabel = etape === "entrainement" ? "Terminer" : "Suivant";
  let btnAction = etape === "entrainement" ? "window.completeLesson()" : "window.grammaireNext()";

  app.innerHTML = `<div class="player-screen">
    <div class="progress-bar"><i style="width:${progress}%"></i></div>
    <div style="display:flex; justify-content:space-between; margin-bottom:20px;">
      <button class="sec" onclick="window.showTheme(window.currentThemeId)">✕ Quitter</button>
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
// --- 8. PRODUCTION ÉCRITE ---
window.renderProductionEcrite = function() {
  const p = currentLesson;
  const storageKey = `prod_${window.currentLessonId}`;
  const saved = localStorage.getItem(storageKey) || "";

  // 1. On cherche la consigne principale
  let consigne = p.consigne || p.texte || p.description || "";
  
  // 2. Si pas de consigne, on prend les questions
  if (!consigne && p.questions && p.questions.length > 0) {
    consigne = p.questions.map(q => q.texte).join("\n\n");
  }

  // 3. Affichage
  app.innerHTML = `<div class="player-screen">
    <div class="progress-bar"><i style="width:50%"></i></div>
    <div style="display:flex; justify-content:space-between; margin-bottom:20px;">
      <button class="sec" onclick="window.showTheme(window.currentThemeId)">✕ Quitter</button>
      <span style="color:var(--mu);">✍️ Production écrite</span>
    </div>
    <h2>✍️ ${window.escapeHtml(p.titre || "Production écrite")}</h2>
    <div style="background:var(--cd); padding:15px; border-radius:10px; border-left:4px solid var(--ac); margin:20px 0;">
      <p style="margin:0 0 6px 0; font-weight:bold;">Consigne</p>
      <p style="margin:0; line-height:1.6; white-space:pre-wrap;">${window.escapeHtml(consigne || "Rédigez votre texte.")}</p>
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
  
  // 1. On cherche la consigne principale
  let consigne = p.consigne || p.texte || p.description || "";
  
  // 2. Si c'est un jeu de rôle, on affiche les rôles
  let rolesHtml = "";
  if (p.roles) {
    rolesHtml = `<div style="background:white; padding:15px; border-radius:8px; margin-top:15px; font-size:0.95rem; border:1px solid var(--ln);">
      <p style="margin:0 0 10px 0; font-weight:bold; color:var(--ac);">🎭 Les rôles :</p>
      ${Object.entries(p.roles).map(([role, desc]) => 
        `<div style="margin-bottom:10px;">
          <p style="margin:0; font-weight:bold; text-transform:capitalize;">${window.escapeHtml(role)}</p>
          <p style="margin:2px 0 0 0; font-size:0.9rem; line-height:1.5;">${window.escapeHtml(desc)}</p>
        </div>`
      ).join('')}
    </div>`;
  }
  
 // 3. Si pas de consigne, on prend les questions
let questionsHtml = "";
if (!consigne && p.questions && p.questions.length > 0) {
  questionsHtml = `<div style="margin-top:15px;">
   
      ${p.questions.map(q => {
      // 1. Texte de la question
      const texteQuestion = q.texte || q.consigne || "(Consigne non disponible)";
      
      // 2. Sous-questions (a, b, c...)
      let sousQuestionsHtml = "";
      if (q.sous_questions && q.sous_questions.length > 0) {
        sousQuestionsHtml = `<ul style="margin:10px 0 0 0; padding-left:20px; font-size:0.9rem; line-height:1.5; color:var(--tx);">
          ${q.sous_questions.map(sq => `<li style="margin-bottom:4px;"><b>${window.escapeHtml(sq.numero)}.</b> ${window.escapeHtml(sq.texte)}</li>`).join('')}
        </ul>`;
      }

      // 3. Rôles (pour les jeux de rôle)
      let rolesQ = "";
      if (q.roles) {
        rolesQ = `<div style="margin-top:10px; padding-top:10px; border-top:1px dashed var(--ln);">
          <p style="margin:0 0 5px 0; font-size:0.85rem; font-weight:bold; color:var(--ac);">🎭 Rôles :</p>
          ${Object.entries(q.roles).map(([role, desc]) => 
            `<p style="margin:4px 0; font-size:0.85rem;"><b>${window.escapeHtml(role)} :</b> ${window.escapeHtml(desc)}</p>`
          ).join('')}
        </div>`;
      }

      return `
        <div style="background:white; padding:12px; border-radius:8px; margin-bottom:10px; border:1px solid var(--ln);">
          <p style="margin:0; font-weight:bold; color:var(--ac); font-size:0.9rem;">Question ${q.numero || ""}</p>
          <p style="margin:4px 0 0 0; line-height:1.5;">${window.escapeHtml(texteQuestion)}</p>
          ${sousQuestionsHtml}
          ${rolesQ}
        </div>
      `;
    }).join('')}
  </div>`;
}
  // 4. Affichage
  app.innerHTML = `<div class="player-screen">
    <div class="progress-bar"><i style="width:100%"></i></div>
    <div style="display:flex; justify-content:space-between; margin-bottom:20px;">
      <button class="sec" onclick="window.showTheme(window.currentThemeId)">✕ Quitter</button>
      <span style="color:var(--mu);">🗣️ Production orale</span>
    </div>
    <h2>🗣️ ${window.escapeHtml(p.titre || "Production orale")}</h2>
    
    <div style="background:var(--cd); padding:15px; border-radius:10px; border-left:4px solid #d97706; margin:20px 0;">
      <p style="margin:0 0 6px 0; font-weight:bold;">Consigne</p>
      <p style="margin:0; line-height:1.6; white-space:pre-wrap;">${window.escapeHtml(consigne || "Préparez votre intervention.")}</p>
      ${rolesHtml}
      ${questionsHtml}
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
    <button class="sec" onclick="window.showTheme(window.currentThemeId)" style="margin-bottom:20px;">✕ Quitter</button>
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
    <div style="display:flex; gap:15px; justify-content:center; margin-top:30px; flex-wrap:wrap;">
      <button class="btn-primary" onclick="window.showTheme(window.currentThemeId)">Retour au thème</button>
      <button class="sec" onclick="window.showHome()">Tous les thèmes</button>
    </div>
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

// --- 12. MOTEUR EXERCICES DU CAHIER ---
window.renderExercicesCahier = function(section) {
// 💾 On mémorise la section pour les boutons "Retour" et "Quitter"
  window.currentExercicesCahierSection = section;
  const exercices = section.exercices || [];
  let html = `<div class="player-screen">
    <div class="progress-bar"><i style="width:100%"></i></div>
    <button class="sec" onclick="window.showTheme(window.currentThemeId)" style="margin-bottom:20px;">✕ Quitter</button>
    <h2 style="margin-bottom:5px;">📚 ${window.escapeHtml(section.titre || "Exercices")}</h2>
    <p style="color:var(--mu); margin-top:0; margin-bottom:20px;">Choisissez un exercice :</p>`;

  if (exercices.length === 0) {
    html += `<p style="color:var(--mu);">Aucun exercice.</p>`;
  } else {
    html += `<div style="display:flex; flex-direction:column; gap:15px;">`;
    exercices.forEach((ex, idx) => {
      // On vérifie si l'exercice a des questions interactives
      const hasQuestions = ex.questions && ex.questions.length > 0;
      
      html += `
        <div style="background:var(--cd); padding:20px; border-radius:10px; border:1px solid var(--ln); border-left:4px solid var(--ac); cursor:pointer; transition: transform 0.2s;" onclick="window.startExerciceCahier(${idx})">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="color:var(--ac); font-size:1.1rem;">Exercice ${ex.numero || ex.id || "?"}</strong>
            <span style="font-size:0.8rem; color:var(--mu);">${hasQuestions ? ex.questions.length + " questions" : ""}</span>
          </div>
          <p style="margin:10px 0 0 0; font-weight:bold;">${window.escapeHtml(ex.consigne)}</p>
        </div>
      `;
    });
    html += `</div>`;
  }
  
  html += `<button class="btn-primary" style="margin-top:30px;" onclick="window.completeLesson()">Terminer</button></div>`;
  app.innerHTML = html;
};

// Nouvelle fonction pour démarrer un exercice spécifique du cahier
window.startExerciceCahier = function(exIdx) {
  const section = window.currentExercicesCahierSection;
  const ex = section.exercices[exIdx];
  
  // Si l'exercice n'a pas de questions, on affiche juste le texte
  if (!ex.questions || ex.questions.length === 0) {
    let html = `<div class="player-screen">
      <div class="progress-bar"><i style="width:100%"></i></div>
      <button class="sec" onclick="window.renderExercicesCahier(window.currentExercicesCahierSection)" style="margin-bottom:20px;">✕ Quitter</button>
      <h2>📚 Exercice ${ex.numero || ""}</h2>
      <p style="font-weight:bold; font-size:1.1rem;">${window.escapeHtml(ex.consigne || "")}</p>
      <div style="background:white; padding:20px; border-radius:8px; font-size:0.95rem; line-height:1.7; white-space:pre-wrap; border:1px solid #e5e7eb; margin-top:20px;">
        ${window.escapeHtml(ex.texte || "")}
      </div>
      <button class="btn-primary" style="margin-top:30px;" onclick="window.renderExercicesCahier(window.currentExercicesCahierSection)">Retour</button>
    </div>`;
    app.innerHTML = html;
    return;
  }
  
  // Sinon, on lance le moteur QCM comme avant
  validQuestions = ex.questions;
  currentQuestionIndex = 0;
  currentScore = 0;
  window.currentExercice = ex;
  window.renderQuestionCahier();
};
// Moteur QCM modifié pour les exercices du cahier (gère l'audio de l'exercice)
// Moteur QCM modifié pour les exercices du cahier (gère l'audio de l'exercice)
window.renderQuestionCahier = function() {
  // 1. Si on a fini toutes les questions
  if (currentQuestionIndex >= validQuestions.length) {
    app.innerHTML = `<div class="player-screen" style="text-align:center; justify-content:center;">
      <h1 style="font-size:4rem; margin:0;">🎉</h1>
      <h2>Exercice terminé !</h2>
      <p>Ton score : <b>${currentScore} / ${validQuestions.length}</b></p>
      <button class="btn-primary" style="margin-top:30px;" onclick="window.renderExercicesCahier(window.currentExercicesCahierSection)">Retour aux exercices</button>
    </div>`;
    return;
  }

  const q = validQuestions[currentQuestionIndex];
  const ex = window.currentExercice;
  
  // 2. Préparation de l'en-tête (bouton Quitter, barre de progression, titre)
  let html = `<div class="player-screen">
    <div class="progress-bar"><i style="width:${(currentQuestionIndex / validQuestions.length) * 100}%"></i></div>
    <button class="sec" onclick="window.renderExercicesCahier(window.currentExercicesCahierSection)" style="align-self:flex-start; margin-bottom:20px;">✕ Quitter</button>
    <h3 style="margin-top:0;">Exercice ${ex.numero || ""} - Question ${currentQuestionIndex + 1}/${validQuestions.length}</h3>`;
  
  // 3. Affichage de l'audio (si présent dans l'exercice)
  if (ex.audio && ex.audio !== "Non spécifié") {
    html += `<div style="background:#f0fdf4; padding:12px; border-radius:8px; margin-bottom:20px; border:1px solid #bbf7d0;">
      <p style="margin:0 0 8px 0; font-size:0.9rem; font-weight:bold; color:#166534;">🎧 Audio :</p>
      <audio controls style="width:100%;"><source src="audios/${ex.audio}" type="audio/mpeg"></audio>
    </div>`;
  }
  
  // 4. Affichage de la question
  html += `<div class="question-text">${currentQuestionIndex + 1}. ${window.escapeHtml(q.texte)}</div>`;

  // 5. Si c'est un QCM (avec des choix)
  if (q.choix && q.choix.length > 0) {
    html += `<div class="options-grid">
      ${q.choix.map((c, j) => `<div class="option-btn" id="opt-${j}" onclick="window.selectOption(${j})">${window.escapeHtml(c)}</div>`).join('')}
    </div>`;
  } 
  // 6. Sinon, c'est une question ouverte (zone de texte)
  else {
    html += `<textarea id="open-textarea" class="editor-area" placeholder="Rédigez votre réponse ici..."></textarea>`;
  }

  // 7. Pied de page (feedback + bouton Vérifier)
  html += `<div id="feedback" style="min-height: 60px; margin-top:20px;"></div>
    <button id="btn-action" class="btn-primary" onclick="window.checkAnswerCahier()">Vérifier</button>
  </div>`;

  app.innerHTML = html;
  currentSelection = null;
};

// Vérification de la réponse (version cahier)
window.checkAnswerCahier = function() {
  const q = validQuestions[currentQuestionIndex];
  const btn = document.getElementById("btn-action");
  const fb = document.getElementById("feedback");

  if (btn.textContent === "Continuer") {
    currentQuestionIndex++;
    window.renderQuestionCahier();
    return;
  }

  if (q.choix && q.choix.length > 0) {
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
  } else {
    fb.innerHTML = `<div class="fb g">✅ Réponse enregistrée.</div>`;
  }
  btn.textContent = "Continuer";
};

// Pour le debug (accès depuis la console)
//window.currentLesson = () => currentLesson;  // ou window._getLesson = () => currentLesson
// Démarrage de l'application
loadData();

// Appelle cette fonction au démarrage (juste après loadData())
checkUserData();

