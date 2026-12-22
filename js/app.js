// js/app.js
import { loadConfirmSetting, saveConfirmSetting, saveTheme } from './storage.js';
import { getTasks, getFilteredTasks, addTask, updateTask, toggleTask, deleteTask, clearCompletedTasks } from './tasks.js';
import { renderTasks, getTodayString, updateFilterTitle  } from './ui.js';
import { initTheme, applyTheme } from './theme.js';

/* ======================================
   1. SÉLECTEURS DOM
   ====================================== */
// Sidebar & Filtres
const sidebar = document.querySelector('#sidebar');
const mainContent = document.querySelector('main');
const headerContent = document.querySelector('header');
const btnsControlSidebar = document.querySelectorAll('[popovertarget="sidebar"]');
const tabsStatus = document.querySelectorAll('[data-status]');
const btnsCategories = document.querySelectorAll('[data-category]');
const closeCategoryBtn = document.querySelector('button[data-action="clear-category"]');

// Liste & Modales
const taskList = document.querySelector('#task-list');
const taskDialog = document.querySelector('#task-modal');
const confirmDialog = document.querySelector('#confirm-modal');
const settingsDialog = document.querySelector('#settings-modal');

// Formulaire Tâche
const modalForm = document.querySelector('#modal-form');
const taskTitle = document.querySelector('#task-title');
const taskCategory = document.querySelector('#task-category');
const taskDate = document.querySelector('#task-date');
const taskTitleError = document.querySelector('#task-title-error');
const taskDialogTitle = document.querySelector('#task-modal-title');
const submitTaskBtn = modalForm.querySelector('button[type="submit"]');

// Boutons, Recherche & Paramètres
const addTaskBtn = document.querySelector('button[data-action="add"]');
const closeDialogBtn = document.querySelectorAll('button[data-action="close"]');
const settingsBtns = document.querySelectorAll('button[data-action="open-settings"]');
const confirmDeleteBtn = confirmDialog?.querySelector('button[data-action="confirm-delete"]');
const clearCompletedBtn = document.querySelector('[data-action="clear-completed"]');
const switchConfirm = document.querySelector('.switch__input');
const themeSelect = document.querySelector('#theme-select');
const inputSearch = document.querySelector('#search-input');

/* ======================================
   2. ÉTAT DE L'INTERFACE (UI State)
   ====================================== */
let taskToEditId = null;
let taskToDeleteId = null;
let currentStatus = 'all';
let currentCategory = null;
let currentSearch = '';

/* ======================================
   3. FONCTIONS DE COORDINATION
   ====================================== */
function refreshUI(){
  const allTask = getTasks();
  const filtered = getFilteredTasks(currentStatus, currentCategory, currentSearch);
  renderTasks(allTask, filtered);
  updateFilterTitle(currentStatus, currentCategory, filtered.length);
}
function resetModal() {
  modalForm.reset();
  taskTitleError.hidden = true;
  taskToEditId = null;
  taskDialogTitle.textContent = 'Ajouter une tâche';
  submitTaskBtn.textContent = 'Ajouter';
  taskDate.value = getTodayString();
}

const desktopSidebar = window.matchMedia('(min-width: 768px)');
function syncSidebar() {
  if (desktopSidebar.matches) {
    sidebar?.removeAttribute('popover');
    if (mainContent) mainContent.inert = false;
    if (headerContent) headerContent.inert = false;
  } else {
    sidebar?.setAttribute('popover', 'manual');
  }
}

/* ======================================
   4. INITIALISATION AU DÉMARRAGE
   ====================================== */
initTheme();
if (switchConfirm) switchConfirm.checked = loadConfirmSetting();
syncSidebar();
refreshUI();


/* ======================================
   5. ÉCOUTEURS D'ÉVÉNEMENTS
   ====================================== */

// --- Sidebar ---
desktopSidebar.addEventListener('change', syncSidebar);

sidebar?.addEventListener('toggle', (event) => {
  const isOpen = event.newState === 'open';
  btnsControlSidebar.forEach(btn => btn.setAttribute('aria-expanded', String(isOpen)));

  if (!desktopSidebar.matches) {
    if (mainContent) mainContent.inert = isOpen;
    if (headerContent) headerContent.inert = isOpen;
  }
});

document.addEventListener('click', (event) => {
  if (!desktopSidebar.matches && sidebar?.matches(':popover-open')) {
    const isClickInsideSidebar = sidebar.contains(event.target);
    const isClickOnToggleBtn = event.target.closest('[popovertarget="sidebar"]');

    if (!isClickInsideSidebar && !isClickOnToggleBtn) {
      event.stopPropagation();
      event.preventDefault();
      sidebar.hidePopover();
    }
  }
}, true);


// Le Bouton « Tâches » de la navigation mobile fait remonter en haut
document.querySelector('[data-action="scroll-top"]')
  ?.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

// --- Ouverture des modales ---
addTaskBtn?.addEventListener('click', () => {
  resetModal();
  taskDialog?.showModal();
});
settingsBtns.forEach(btn => {
  btn.addEventListener('click', () => settingsDialog?.showModal());
});
// --- Fermeture des modales (boutons Fermer/Annuler + clic extérieur) ---
closeDialogBtn.forEach(btn => {
  btn.addEventListener('click', () => {
    const dialog = btn.closest('dialog');
    if (dialog === taskDialog) resetModal();
    if (dialog === confirmDialog) taskToDeleteId = null;
    dialog?.close();
  });
});
// --- Fermeture des modales clic extérieur)
[taskDialog, confirmDialog, settingsDialog].forEach(dialog => {
  dialog?.addEventListener('click', (e) => {
    if (e.target === dialog) {
      if (dialog === taskDialog) resetModal();
      if (dialog === confirmDialog) taskToDeleteId = null;
      dialog.close();
    }
  });
});


// --- Formulaire (Ajout & Modification) ---
modalForm?.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = taskTitle.value;
  if(title === ''){
    taskTitleError.hidden = false;
    return;
  }
  
  if (taskToEditId) {
    updateTask(taskToEditId, title, taskCategory.value, taskDate.value);
  } else {
    addTask(title, taskCategory.value, taskDate.value);
  }
  resetModal();
  taskDialog.close();
  refreshUI();
});

// Masquer le message d'erreur lorsque l'input est n'est plus vide
taskTitle?.addEventListener('input', () => {
  if (taskTitle.value.trim() !== '') taskTitleError.hidden = true;
});

// --- Clics sur la liste (Modifier / Supprimer) ---
taskList?.addEventListener('click', (event) => {
  const editBtn = event.target.closest('button[data-action="edit"]');
  const deleteBtn = event.target.closest('button[data-action="delete"]');

  if(editBtn){
    const id = Number(editBtn.closest('li').dataset.id);
    const task = getTasks().find(t => t.id === id);

    if(!task) return;

    taskTitle.value = task.title;
    taskCategory.value = task.category;
    taskDate.value = task.date;
    taskToEditId = id;
    taskDialogTitle.textContent = 'Modifier la tâche';
    submitTaskBtn.textContent = 'Enregistrer';
    taskDialog?.showModal();
  }

  if(deleteBtn){
    const id = Number(deleteBtn.closest('li').dataset.id);

    // Si l'utilisateur a désactivé la confirmation dans les paramètres
    if (switchConfirm && !switchConfirm.checked) {
      deleteTask(id);
      refreshUI();
      return;
    }

    taskToDeleteId = id;
    confirmDialog?.showModal();
  }
});

confirmDeleteBtn?.addEventListener('click', () => {
  if (taskToDeleteId) {
    deleteTask(taskToDeleteId);
    taskToDeleteId = null;
  }
  confirmDialog?.close();
  refreshUI();
});

taskList?.addEventListener('change', (e) => {
  if(e.target.matches('.task__check'));
  const id = Number(e.target.closest('li').dataset.id);
  toggleTask(id);
  refreshUI();
});

// --- Recherche & Filtres ---
inputSearch?.addEventListener('input', () => {
  currentSearch = inputSearch.value.trim();
  refreshUI();
});

tabsStatus.forEach(tab => {
  tab.addEventListener('click', () => {
    currentStatus = tab.dataset.status;
    tabsStatus.forEach(t => t.setAttribute('aria-pressed', String(t.dataset.status === currentStatus)));
    refreshUI();
  });
});

//Gestion des évènements sur category
btnsCategories?.forEach(btn => {
  btn.addEventListener('click', () => {
    const clicked = btn.dataset.category;
    currentCategory = currentCategory === clicked ? null : clicked;

    if(closeCategoryBtn) closeCategoryBtn.hidden = (currentCategory === null);

    btnsCategories.forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.category === currentCategory));
    });
    refreshUI();
  });

});

closeCategoryBtn?.addEventListener('click', () => {
  btnsCategories?.forEach(btn => {
    btn.setAttribute('aria-pressed', 'false');
  });
  closeCategoryBtn.hidden = true;
  currentCategory = null;
  refreshUI();
});
// --- Paramètres ---
switchConfirm?.addEventListener('change', () => {
  saveConfirmSetting(switchConfirm.checked);
});

clearCompletedBtn?.addEventListener('click', () => {
  clearCompletedTasks();
  settingsDialog?.close();
  refreshUI();
});

themeSelect?.addEventListener('change', () => {
  const choice = themeSelect.value;
  saveTheme(choice);
  applyTheme(choice);
});
