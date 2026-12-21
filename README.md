# TodoList_Js
Application Web responsive de gestion des tâches 



/* ======================================
   1. SELECTEURS DOM
   ====================================== */

// Sidebar et filtres
const sidebar = document.querySelector('#sidebar');
const btnsControlSidebar = document.querySelectorAll('[popovertarget="sidebar"]');
const tabsStatus = document.querySelectorAll('[data-status]');
const btnsCategories = document.querySelectorAll('[data-category]');
const categoryDiv = document.querySelector('.slidebar__categories');
const closeCategoryBtn = document.querySelector('.slidebar__categories button[data-action="close"]');

// Liste, compteurs et progression
const taskList = document.querySelector('#task-list');
const countAllTasks = document.querySelectorAll('span[data-count="all"]');
const countDoneTasks = document.querySelectorAll('span[data-count="done"]');
const countTodoTasks = document.querySelector('span[data-count="todo"]');
const countTodoWork = document.querySelector('span[data-count="work"]');
const countTodoHome = document.querySelector('span[data-count="home"]');
const countTodoPersonal = document.querySelector('span[data-count="personal"]');

// Modales et formulaire
const taskDialog = document.querySelector('#task-modal');
const confirmDialog = document.querySelector('#confirm-modal');
const settingsDialog = document.querySelector('#settings-modal');
const modalForm = document.querySelector('#modal-form');
const taskTitle = document.querySelector('#task-title');
const taskCategory = document.querySelector('#task-category');
const taskDate = document.querySelector('#task-date');
const taskTitleError = document.querySelector('#task-title-error');
const taskDialogTitle = document.querySelector('#task-modal-title');
const submitTaskBtn = modalForm.querySelector('button[type="submit"]');

// Boutons et recherche
const addTaskBtn = document.querySelector('button[data-action="add"]');
const closeDialogBtn = document.querySelectorAll('button[data-action="close"]');
const settingsBtns = document.querySelectorAll('button[data-action="open-settings"]');
const confirmDeleteBtn = confirmDialog?.querySelector('button[data-action="confirm-delete"]');
const btnDeleteTasks = document.querySelector('#deleteTasks');
const switchConfirm = document.querySelector('.switch__input');
const inputSearch = document.querySelector('#search-input');

/* ======================================
   2. ÉTAT DE L'APPLICATION
   ====================================== */

const savedTasks = localStorage.getItem('tasks');
const savedConfirmSetting = localStorage.getItem('confirmBeforeDelete');
if(switchConfirm && savedConfirmSetting !== null){
  switchConfirm.checked = JSON.parse(savedConfirmSetting);
}
let tasks = savedTasks ? JSON.parse(savedTasks) : [];

let taskToEdit = null;
let taskToDelete = null;
let currentSatus = 'all';
let currentCategories = null;
let currentSearch = '';

const categories = ['travail', 'personnel', 'maison'];
const modalCloseByBackdrop = [taskDialog, confirmDialog, settingsDialog];


/* ==========================================================================
   3. FONCTIONS
   ========================================================================== */

// Persistance
function saveTasks(){
  localStorage.setItem('tasks', JSON.stringify(tasks))
}

// Affichage
function createTaskElement({id, title, category, date, done}){
  const li = document.createElement('li');
  li.classList.add('task');
  li.dataset.id = id;

  li.innerHTML = `
      <label class="task__title">
          <input class="task__check" type="checkbox" ${done ? 'checked' : ''}>
          <span>${title}</span>
      </label>
      <div class="task__meta">
          <span class="badge badge--${category}">${category}</span>
          <time datetime="${date}">
              <svg class="icon" width="24" height="24" aria-hidden="true"><use href="./assets/icons/calendar.svg"/></svg>
             ${date}
          </time>
      </div>
      <div class="task__actions">
          <button class="icon-btn" type="button" aria-label="Modifier : ${title}" aria-controls="task-modal" data-action="edit">
              <svg class="icon" width="24" height="24" aria-hidden="true"><use href="./assets/icons/pen.svg"/></svg>
          </button>
          <button class="icon-btn icon-btn--danger" type="button" aria-label="Supprimer : ${title}" aria-controls="confirm-modal" data-action="delete">
              <svg class="icon" width="24" height="24" aria-hidden="true"><use href="./assets/icons/trash.svg"/></svg>
          </button>
      </div>
    ` ;
  return li;
}
