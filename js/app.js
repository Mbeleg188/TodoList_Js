/* ======================================
   1. SELECTEURS
   ====================================== */

const savedTasks = localStorage.getItem('tasks');
const switchConfirm = document.querySelector('.switch__input');
const savedConfirmSetting = localStorage.getItem('confirmBeforeDelete');
if(switchConfirm && savedConfirmSetting !== null){
  switchConfirm.checked = JSON.parse(savedConfirmSetting);
}
// tableau de tâches
let tasks = savedTasks ? JSON.parse(savedTasks) : [];


// Selecteurs de la sidebar
const sidebar = document.querySelector('#sidebar');
const btnsControlSidebar = document.querySelectorAll('[popovertarget="sidebar"]');


// Listes et modale
const taskList = document.querySelector('#task-list');
const taskDialog = document.querySelector('#task-modal');
const confirmDialog = document.querySelector('#confirm-modal');
const settingsDialog = document.querySelector('#settings-modal');

const countAllTasks = document.querySelectorAll('span[data-count="all"]');
const countDoneTasks = document.querySelectorAll('span[data-count="done"]');
const countTodoTasks = document.querySelector('span[data-count="todo"]');

const countTodoWork = document.querySelector('span[data-count="work"]');
const countTodoHome = document.querySelector('span[data-count="home"]');
const countTodoPersonal = document.querySelector('span[data-count="personal"]');

//Gestion des aria-pressed sur les boutons de filtres
const tabsStatus = document.querySelectorAll('[data-status]');
const btnsCategories = document.querySelectorAll('[data-category]');


//Boutons d'actions principaux
const addTaskBtn = document.querySelector('button[data-action="add"]');
const closeDialogBtn = document.querySelectorAll('button[data-action="close"]');
const closeCategoryBtn = document.querySelector('.slidebar__categories button[data-action="close"]');
const settingsBtns = document.querySelectorAll('button[data-action="open-settings"]');
const confirmDeleteBtn = confirmDialog?.querySelector('button[data-action="confirm-delete"]');
const btnDeleteTasks = document.querySelector('#deleteTasks');

const categoryDiv = document.querySelector('.slidebar__categories');


//Element du formulaire
const modalForm = document.querySelector('#modal-form');
const taskTitle = document.querySelector('#task-title');
const taskCategory = document.querySelector('#task-category');
const taskDate = document.querySelector('#task-date');
const taskTitleError = document.querySelector('#task-title-error');
const taskDialogTitle = document.querySelector('#task-modal-title');
const submitTaskBtn = modalForm.querySelector('button[type="submit"]');

const inputSearch = document.querySelector('#search-input');


/* ======================================
   2. Variables d'état
   ====================================== */
let taskToEdit = null;
let taskToDelete = null;
let currentSatus = 'all';
let currentCategories = null;
let currentSearch = '';



const categories = ['travail', 'personnel', 'maison'];


// Tableau des modales à fermer avec le Backdrop
const modalCloseByBackdrop = [taskDialog, confirmDialog, settingsDialog];


/* ==========================================================================
   3. FONCTIONS (Les actions réutilisables)
   ========================================================================== */

function saveTasks(){
  localStorage.setItem('tasks', JSON.stringify(tasks))
}

// fonction qui réinitialiser tout le formulaire, ainsi que l'erreur
function resetModal() {
  modalForm.reset();  
  taskTitleError.hidden = true; 
  taskToEdit = null;
  taskDialogTitle.textContent = 'Ajouter une tâche';
  submitTaskBtn.textContent = 'Ajouter'
}

//Fonction de création d'un li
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

//Ajout d'une nouvelle tâche
function addTask(title, category, date){
    const newTask = {
      id: Date.now(),
      title: title,
      category: category,
      date: date,
      done: false
    };
    tasks.unshift(newTask);
    saveTasks();
    renderTasks();
}

//Affichage des tâches
function renderTasks(){
  taskList.innerHTML = '';
  
  const filteredTasks = tasks.filter(tache => {
    const matchSatus = 
      currentSatus === 'all' ||
      (currentSatus === 'done' && tache.done) ||
      (currentSatus === 'todo' && !tache.done);

    const matchCategories = 
      currentCategories === null || 
      currentCategories === tache.category;

    const matchSearch = 
      tache.title.toLowerCase().includes(currentSearch);

    return matchSatus && matchCategories && matchSearch ;
  });

  if(filteredTasks.length === 0){
    updateEmptyState();
  }else{
    filteredTasks.forEach(tache => {
      const li = createTaskElement(tache);
      taskList.append(li);
    });
  }
  updateTaskCount();
  updateProgress();
}
renderTasks();

function updateTask(idToEdit , title, category, date){

  const task = tasks.find((tache) => tache.id === idToEdit );

  if (task) {
    task.title = title;
    task.category = category;
    task.date = date;
  }
  saveTasks();
  renderTasks();
}
function deleteTask(){
  tasks = tasks.filter(tache => tache.done === true);
  saveTasks()
  renderTasks();
}

//Supprimer les tâches completes
function clearCompletedTasks(){
  tasks = tasks.filter(task => !task.done);
  settingsDialog.close();
  saveTasks();
  renderTasks();
}

// Fonction qui affiche un texte lorsque aucune tâche n'est présente dans la liste 
function updateEmptyState() {
  const emptyState = taskList.querySelector('.task-list__div');

  if (!emptyState) {
    const div = document.createElement('div');
    const p1 = document.createElement('p');
    const p2 = document.createElement('p');
    div.classList.add('task-list__div');
    p1.textContent = 'Aucune tâche à afficher.';
    p2.textContent = 'Clique sur « Ajouter une tâche » pour commencer.';
    div.prepend(p1, p2);
    taskList.prepend(div);
  }
}

function updateTaskCount(){
  const allTasks = tasks.length;
  const allTasksDone = tasks.filter(tache => tache.done === true).length;
  const allTasksTodo = tasks.filter(tache => tache.done === false).length;

  const home = tasks.filter(tache => tache.category === 'maison').length;
  const personal = tasks.filter(tache => tache.category === 'personnel').length;
  const work = tasks.filter(tache => tache.category === 'travail').length;

  //Afficher le nombre les tâches
  if(countAllTasks){
    countAllTasks.forEach(span => {
      span.textContent = allTasks;
    });
  }
  //Afficher le nombre de tâches terminées
  if(countDoneTasks){
    countDoneTasks.forEach(span => {
      span.textContent = allTasksDone
    });
  }
  //Afficher le nombre de tâches à faire
  if(countTodoTasks){
    countTodoTasks.textContent = allTasksTodo
  }

  if(countTodoWork){
    countTodoWork.textContent = work;
  }
  if(countTodoPersonal){
    countTodoPersonal.textContent = personal;
  }
  if(countTodoHome){
    countTodoHome.textContent = home;
  } 
}

function updateProgress(){
  const progressBar = document.querySelector('#progress-bar');
  const progressPercent = document.querySelector('#progress-percent');

  const allTasks = tasks.length;
  const allTasksDone = tasks.filter(tache => tache.done === true).length;

  if(allTasks === 0){
    progressBar.value = 0;
    progressBar.max = 100;
    progressPercent.textContent = '0%';
    return
  }

  progressBar.value = allTasksDone;
  progressBar.max = allTasks;
  const percent = Math.round((allTasksDone / allTasks) * 100);
  progressPercent.textContent = `${percent}%`;
}

//Fonction de recherche
function searchTasks(){
  currentSearch = inputSearch.value.toLowerCase().trim();
  renderTasks();
}

   /* ==========================================================================
   4. ECOUTEURS D'EVENEMENTS
   ========================================================================== */

//Mise à jour de l'accessibilité aria-expanded de la sidebar !!
sidebar.addEventListener('toggle', (event) => {
  const isOpen = event.newState === 'open';
  btnsControlSidebar.forEach(btn => btn.setAttribute('aria-expanded', isOpen));
})

// Ouverture des modales
addTaskBtn?.addEventListener('click', () => {
  resetModal();
  taskDialog?.showModal();
});
settingsBtns.forEach((button) => {
  button.addEventListener('click', () => {
    resetModal();
    settingsDialog.showModal();
  })
});

//Suppression des tâches terminées
btnDeleteTasks.addEventListener('click', clearCompletedTasks);

// Fermeture des modales (annuler, fermer)
closeDialogBtn?.forEach((button) => {
  button.addEventListener('click', () => {
    const currentDialog = button.closest('dialog');
    const currentCategory = button.closest('div');

    if(currentDialog === taskDialog) resetModal();
    if (currentDialog === confirmDialog) taskToDelete = null;
    if (currentDialog === confirmDialog) taskToDelete = null;
    if (currentCategory === categoryDiv){
      closeCategoryBtn.style.display = 'none';
      currentCategories = null;

      btnsCategories?.forEach((b) => b.setAttribute('aria-pressed', 'false'));
      renderTasks();
      return
    } 
    
    currentDialog?.close();
  });
});

modalCloseByBackdrop.forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if(event.target === dialog){
      if(dialog === taskDialog) resetModal();
      if (dialog === confirmDialog) taskToDelete = null;
      dialog.close();
    }
  });
});

//Recuperer l'élément entré dans le input du filtre
inputSearch?.addEventListener('input', searchTasks)

// Délégation d'événements sur la liste (Modifier / Supprimer) 
taskList?.addEventListener('click', (event) => {
  const editBtn = event.target.closest('button[data-action="edit"]');
  const deleteBtn = event.target.closest('button[data-action="delete"]');

  if(editBtn){
    const li = editBtn.closest('li');
    const id = Number(li.dataset.id);

    const task = tasks.find(t => t.id === id);
    if (!task) return;

   taskToEdit = id;

   taskTitle.value = task.title; 
   taskCategory.value = task.category;
   taskDate.value = task.date; 

    taskDialogTitle.textContent = 'Modifier la tâche';
    submitTaskBtn.textContent = 'Enregistrer';

    taskDialog?.showModal();
  }
  if(deleteBtn){
    const li = deleteBtn.closest('li');
    taskToDelete = Number(li.dataset.id);

    if(!switchConfirm.checked){
      deleteTask(taskToDelete);
      taskToDelete = null; 
      return
    }
    confirmDialog?.showModal();
  }
});

// --- Masquer l'erreur dès que l'utilisateur tape ---
taskTitle.addEventListener('input', () => {
  if(taskTitle.value.trim() !==  ''){
    taskTitleError.hidden = true;
  }
});

confirmDeleteBtn?.addEventListener('click', () => {
  if (taskToDelete) {
    deleteTask(taskToDelete);
    taskToDelete = null;  
  }
  confirmDialog?.close();
});

// --- Soumission du formulaire ---
modalForm?.addEventListener('submit', (event) => {
  event.preventDefault();

  const titleValue = taskTitle.value.trim();

  if(titleValue === ''){
    taskTitleError.hidden = false;
    return;
  }

  if(taskToEdit){
    updateTask(taskToEdit, titleValue, taskCategory.value, taskDate.value);
  }else{
    addTask(titleValue, taskCategory.value, taskDate.value);
  }
  resetModal();
  taskDialog.close();
});

taskList?.addEventListener('change', (event) => {
  if(event.target.matches('.task__check')){
    const li = event.target.closest('li');
    const id = Number(li.dataset.id);

    const task = tasks.find(t => t.id === id);

    if(task){
      task.done = !task.done;
      renderTasks();
    }
  }
   saveTasks(); 
});

switchConfirm?.addEventListener('change', () => {
  localStorage.setItem('confirmBeforeDelete', JSON.stringify(switchConfirm.checked))
  
});

btnsCategories?.forEach(btn => {
  btn.addEventListener('click', () => {

    const clickedCategory = btn.dataset.category;

    if(currentCategories === clickedCategory){
      currentCategories = null;
      closeCategoryBtn.style.display = 'none';

    }else{
      currentCategories = clickedCategory;
      closeCategoryBtn.style.display = 'flex';
    }

    btnsCategories.forEach(b => {
      const isMatch = b.dataset.category === currentCategories;
      b.setAttribute('aria-pressed', String(isMatch));
    });

    renderTasks();
  });
  
});

tabsStatus?.forEach(tab => {

  tab.addEventListener('click', () => {
    currentSatus = tab.dataset.status;
    tabsStatus.forEach(t => 
    {
      const isMatch = t.dataset.status === currentSatus;
      t.setAttribute('aria-pressed', String(isMatch));
    }
    );
    renderTasks();
  })
});