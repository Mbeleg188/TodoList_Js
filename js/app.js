/* ======================================
   1. SELECTEURS
   ====================================== */


// Listes et modales
const taskList = document.querySelector('#task-list');
const taskDialog = document.querySelector('#task-modal');
const confirmDialog = document.querySelector('#confirm-modal');
const settingsDialog = document.querySelector('#settings-modal');
const countAllTasks = document.querySelectorAll('span[data-count="all"]');
const countDoneTasks = document.querySelectorAll('span[data-count="done"]');
const countTodoTasks = document.querySelectorAll('span[data-count="todo"]');
//ajout

//Boutons d'actions principaux
const addTaskBtn = document.querySelector('button[data-action="add"]');
const closeDialogBtn = document.querySelectorAll('button[data-action="close"]');
const settingsBtns = document.querySelectorAll('button[data-action="open-settings"]');

const confirmDeleteBtn = confirmDialog?.querySelector('button[data-action="confirm-delete"]');

//Element du formulaire
const modalForm = document.querySelector('#modal-form');
const taskTitle = document.querySelector('#task-title');
const taskCategory = document.querySelector('#task-category');
const taskDate = document.querySelector('#task-date');
const taskTitleError = document.querySelector('#task-title-error');
const taskDialogTitle = document.querySelector('#task-modal-title');
const submitTaskBtn = modalForm.querySelector('button[type="submit"]');


/* ======================================
   2. Variables d'état
   ====================================== */
let taskToEdit = null;
let taskToDelete = null;

//ajout


/* ==========================================================================
   3. FONCTIONS (Les actions réutilisables)
   ========================================================================== */

// fonction qui réinitialiser tout le formulaire, ainsi que l'erreur
function resetModal() {
  modalForm.reset();  
  taskTitleError.hidden = true; 
  taskToEdit = null;
  taskDialogTitle.textContent = 'Ajouter une tâche';
  submitTaskBtn.textContent = 'Ajouter'
}

// Fonction de création de li 
function createTaskElement(title, category, date){
  const li = document.createElement('li');
  li.classList.add('task');

  li.dataset.title = title;
  li.dataset.category = category;
  li.dataset.date = date;

  li.innerHTML = `
      <label class="task__title">
          <input class="task__check" type="checkbox">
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

function updateTaskElement(task, title, category, date){
  taskToEdit.dataset.title = title;
  taskToEdit.dataset.category = category;
  taskToEdit.dataset.date = date;

  // 2. Mettre à jour le titre dans le DOM (sans écraser la checkbox)
  const titleSpan = task.querySelector('.task__title span');
  if (titleSpan) titleSpan.textContent = title;

   // 3. Mettre à jour le badge de catégorie
  const badge = task.querySelector('.badge');
  if (badge) {
    badge.className = `badge badge--${category}`;
    badge.textContent = category;
  }

  // 4. Mettre à jour la date (attribut datetime + texte après le SVG)
  const timeEl = task.querySelector('time');
  if (timeEl) {
    timeEl.setAttribute('datetime', date);
    timeEl.innerHTML = `
      <svg class="icon" width="24" height="24" aria-hidden="true"><use href="./assets/icons/calendar.svg"/></svg>
      ${date}
    `;
  }

  // 5. Mettre à jour l'accessibilité (aria-label) des boutons
  const editBtn = task.querySelector('button[data-action="edit"]');
  const deleteBtn = task.querySelector('button[data-action="delete"]');
  if (editBtn) editBtn.setAttribute('aria-label', `Modifier : ${title}`);
  if (deleteBtn) deleteBtn.setAttribute('aria-label', `Supprimer : ${title}`);
}

function updateEmptyState() {
  const emptyState = taskList.querySelector('.task-list__div');

  if (taskList.querySelector('li')) {
    emptyState?.remove();
    return;
  }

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
updateEmptyState();

function updateTaskCount(){
  const allTasks = taskList.querySelectorAll('li.task').length;
  const allTasksDone = taskList.querySelectorAll('li.task .task__check:checked').length;

  if(countAllTasks){
    countAllTasks.forEach(span => {
      span.textContent = allTasks;
    });
  }

  if(countDoneTasks){
    countDoneTasks.forEach(span => {
      span.textContent = allTasksDone
    });
  }
  
  // if(countTodoTasks){
  //   countTodoTasks.forEach(span => {
  //     span.textContent = allTasksTodo;
  //   });
  // }
    
}
updateTaskCount();

function updateProgress(){
  const progressBar = document.querySelector('#progress-bar');
  const progressPercent = document.querySelector('#progress-percent');
  const allTasks = taskList.querySelectorAll('li.task').length;
  const allTasksDone = taskList.querySelectorAll('li.task .task__check:checked').length;

  if(allTasks === 0){
    progressBar.value = 0;
    progressBar.max = 100;
    progressPercent.textContent = '0%';
    return;
  }

  progressBar.value = allTasksDone;
  progressBar.max = allTasks;
  const percent = Math.round(allTasksDone / allTasks * 100);
  progressPercent.textContent = `${percent}%`;

}
updateProgress();

/* ==========================================================================
   4. ECOUTEURS D'EVENEMENTS
   ========================================================================== */

taskList?.addEventListener('change', (event) => {
  // Vérifie si l'élément qui a changé est bien une case à cocher de tâche
  if (event.target.matches('.task__check')) {
    updateTaskCount();
    updateProgress();
  }
});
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

// Fermeture des modales (annuler, fermer)
closeDialogBtn?.forEach((button) => {
  button.addEventListener('click', () => {
    const currentDialog = button.closest('dialog');

    if(currentDialog === taskDialog) resetModal();
    if (currentDialog === confirmDialog) taskToDelete = null;
    currentDialog.close();
  });
});

// Fermeture des modales par le backdrop
[taskDialog, confirmDialog, settingsDialog].forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if(event.target === dialog){
      if(dialog === taskDialog) resetModal();
      if (dialog === confirmDialog) taskToDelete = null;
      dialog.close();
    }
  });
});

// Délégation d'événements sur la liste (Modifier / Supprimer) 
taskList?.addEventListener('click', (event) => {
  const editBtn = event.target.closest('button[data-action="edit"]');
  const deleteBtn = event.target.closest('button[data-action="delete"]');

  if(editBtn){
    taskToEdit = editBtn.closest('li');

    // Récupérer les valeurs actuelles de la tâche et remplir le formulaire
    taskTitle.value = taskToEdit.dataset.title || taskToEdit.querySelector('.task__title').textContent.trim();
    taskCategory.value = taskToEdit.dataset.category || taskToEdit.querySelector('.badge').textContent.trim();
    taskDate.value = taskToEdit.dataset.date || taskToEdit.querySelector('time').getAttribute('datetime');

    // Adapter l'interface de la modale
    taskDialogTitle.textContent = 'Modifier la tâche';
    submitTaskBtn.textContent = 'Enregistrer';

    taskDialog?.showModal();
  }
  if(deleteBtn){
    taskToDelete = deleteBtn.closest('li');
    confirmDialog?.showModal();
  }
});

// Confirmation de la suppression dans la modale #confirm-modal
confirmDeleteBtn?.addEventListener('click', () => {
  if (taskToDelete) {
    taskToDelete.remove(); // Supprime l'élément du DOM
    taskToDelete = null;   // Réinitialise la variable d'état
    updateEmptyState();
    updateTaskCount();
    updateProgress();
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
    updateTaskElement(taskToEdit, titleValue, taskCategory.value, taskDate.value);
  }else{
    // Mode AJOUT : on crée une nouvelle tâche et on l'ajoute en haut de la liste
    const newTask = createTaskElement(titleValue, taskCategory.value, taskDate.value);
    taskList.prepend(newTask);
    updateEmptyState();
    updateTaskCount();
    updateProgress();
  }
  resetModal();
  taskDialog.close();
});

// --- Masquer l'erreur dès que l'utilisateur tape ---
taskTitle.addEventListener('input', () => {
  if(taskTitle.value.trim() !==  ''){
    taskTitleError.hidden = true;
  }
})
