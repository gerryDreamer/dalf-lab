/**
 * db.js — Base de données locale (IndexedDB) pour DALF Lab
 * Gère les comptes utilisateurs multiples, la progression, et la sauvegarde.
 */

const DB_NAME = "DalfLabDB";
const DB_VERSION = 1;
let db = null;

// 1. Initialiser la base
function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = (e) => reject(e);
    request.onsuccess = (e) => {
      db = e.target.result;
      console.log("✅ Base de données DALF Lab initialisée.");
      resolve();
    };
    
    request.onupgradeneeded = (e) => {
      const database = e.target.result;
      // Table des utilisateurs (profils)
      if (!database.objectStoreNames.contains("users")) {
        database.createObjectStore("users", { keyPath: "id" });
      }
      // Table des réponses et de la progression
      if (!database.objectStoreNames.contains("answers")) {
        database.createObjectStore("answers", { keyPath: "id", autoIncrement: true });
      }
    };
  });
}

// 2. Sauvegarder un utilisateur (Créer ou Mettre à jour)
async function saveUser(user) {
  if (!db) await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("users", "readwrite");
    const store = tx.objectStore("users");
    const request = store.put(user);
    
    request.onsuccess = () => resolve(user);
    request.onerror = () => reject(request.error);
  });
}

// 3. Récupérer un utilisateur par son ID
async function getUser(id) {
  if (!db) await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("users", "readonly");
    const store = tx.objectStore("users");
    const request = store.get(id);
    
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// 4. Récupérer TOUS les utilisateurs (pour l'écran de sélection de profil)
async function getAllUsers() {
  if (!db) await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("users", "readonly");
    const store = tx.objectStore("users");
    const request = store.getAll();
    
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

// 5. Supprimer un utilisateur
async function deleteUser(id) {
  if (!db) await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("users", "readwrite");
    const store = tx.objectStore("users");
    const request = store.delete(id);
    
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

// 6. Sauvegarder une réponse/progression pour un utilisateur
async function saveAnswer(userId, lessonId, questionIndex, answerData) {
  if (!db) await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("answers", "readwrite");
    const store = tx.objectStore("answers");
    const record = {
      id: `${userId}_${lessonId}_${questionIndex}`,
      userId,
      lessonId,
      questionIndex,
      ...answerData,
      timestamp: Date.now()
    };
    const request = store.put(record);
    request.onsuccess = () => resolve(record);
    request.onerror = () => reject(request.error);
  });
}

// 7. Récupérer les réponses d'un utilisateur
async function getUserAnswers(userId) {
  if (!db) await initDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("answers", "readonly");
    const store = tx.objectStore("answers");
    const request = store.getAll();
    
    request.onsuccess = () => {
      // Filtrer par userId
      const all = request.result || [];
      resolve(all.filter(a => a.userId === userId));
    };
    request.onerror = () => reject(request.error);
  });
}

// 8. Exporter toutes les données d'un utilisateur (User + Answers)
async function exportUserData(userId) {
  const user = await getUser(userId);
  const answers = await getUserAnswers(userId);
  return { user, answers };
}

// 9. Importer les données d'un utilisateur (remplace ou fusionne)
async function importUserData(data) {
  if (!data || !data.user) throw new Error("Format de fichier invalide.");
  
  // 1. Sauvegarder/Mettre à jour l'utilisateur
  await saveUser(data.user);
  
  // 2. Sauvegarder les réponses
  if (data.answers && Array.isArray(data.answers)) {
    for (const ans of data.answers) {
      await saveAnswer(ans.userId, ans.lessonId, ans.questionIndex, {
        isCorrect: ans.isCorrect,
        userChoice: ans.userChoice,
        userText: ans.userText,
        questionText: ans.questionText
      });
    }
  }
  
  return data.user.id;
}

// Exposer les fonctions globalement pour que app.js puisse les utiliser
window.exportUserData = exportUserData;
window.importUserData = importUserData;
window.initDB = initDB;
window.saveUser = saveUser;
window.getUser = getUser;
window.getAllUsers = getAllUsers;
window.deleteUser = deleteUser;
window.saveAnswer = saveAnswer;
window.getUserAnswers = getUserAnswers;

// Initialiser la base dès le chargement
initDB();
