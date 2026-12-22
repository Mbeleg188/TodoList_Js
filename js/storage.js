// js/storage.js

// Les tâches affichées uniquement lors de la toute première visite
const DEFAULT_TASKS = [
  
];

// 1. Charger les tâches depuis le navigateur
export function loadTasks(){
    try{
        const saved = localStorage.getItem('tasks');

        if(saved === null) return [...DEFAULT_TASKS];
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed) ? parsed : [...DEFAULT_TASKS];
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
  try {
    const saved = localStorage.getItem('confirmBeforeDelete');
    if (saved === null) return true;

    const parsed = JSON.parse(saved);
    return typeof parsed === 'boolean' ? parsed : true;
  } catch (error) {
    return true;
  }
}

export function saveConfirmSetting(isChecked) {
  try {
    localStorage.setItem('confirmBeforeDelete', JSON.stringify(isChecked));
  } catch (e) {
    console.warn("Impossible de sauvegarder l'option de confirmation", e);
  }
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






