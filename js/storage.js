// js/storage.js

// Les tâches affichées uniquement lors de la toute première visite
const DEFAULT_TASKS = [
  { id: 1, title: "Finaliser la maquette TaskFlow", category: "travail", date: "2026-12-10", done: false },
  { id: 2, title: "Faire les courses de la semaine", category: "maison", date: "2026-12-12", done: true },
];

// 1. Charger les tâches depuis le navigateur
export function loadTasks(){
    try{
        const saved = localStorage.getItem('tasks');

        if(saved === null) return [...DEFAULT_TASKS];
        return JSON.parse(saved);
    }catch(e){
        return [...DEFAULT_TASKS];
    }
}

// 2. Sauvegarder les tâches
export function saveTasks(tasks){
    try{
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }catch(e){
        console.warn("Impossible de sauvegarder dans localStorage", e);
    }
}

// 3. Charger et sauvegarder l'option "Confirmer avant suppression"
export function loadConfirmSetting() {
  const saved = localStorage.getItem('confirmBeforeDelete');
  return saved === null ? true : JSON.parse(saved); // Activé par défaut
}

export function saveConfirmSetting(isChecked) {
  localStorage.setItem('confirmBeforeDelete', JSON.stringify(isChecked));
}

// 4. Charger et sauvegarder le thème ('system', 'light' ou 'dark')
export function loadTheme(){
    return localStorage.getItem('theme') || 'system';
}
export function saveTheme(theme){
    try{
        localStorage.setItem('theme', theme);
    }catch(e){
        console.warn("Impossible de sauvegarder le thème", e);
    }
    
}






