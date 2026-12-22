// js/ui.js

const taskList = document.querySelector('#task-list');
const taskTemplate = document.querySelector('#task-template');
const progressBar = document.querySelector('#progress-bar');
const progressPercent = document.querySelector('#progress-percent');
const progressText = document.querySelector('#progress-text');
const filterTitle = document.querySelector('.content__title');


// function filteredTitle(status){
//   if(!filterTitle) return

//   if(status === '')
// }
export function getTodayString(){
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}
// 1. Créer un <li> à partir du <template> (100% sécurisé contre XSS)
function createTaskElement(task){
    const clone = taskTemplate.content.cloneNode(true);
    const li = clone.querySelector('li');

    li.dataset.id = task.id
    if(task.done) li.classList.add('task--done');

    // Case à cocher
    const checkbox = li.querySelector('.task__check');
    checkbox.checked = task.done;

    // Titre
    const title = li.querySelector('.task__name').textContent = task.title;

    // Catégorie
    const badge = li.querySelector('.badge')
    badge.textContent = task.category;
    badge.className = `badge badge--${task.category}`;

    // Date
    const timeEl = li.querySelector('.task__date');
    const dateTextEl = li.querySelector('.task__date-text');
    const isLate = task.date !== '' && !task.done && task.date < getTodayString();

    timeEl.setAttribute('datetime', task.date);

    if(isLate){
        timeEl.classList.add('task__date--late');
        dateTextEl.textContent = `${task.date} (en retard)`;
    }else{
        dateTextEl.textContent = task.date;
    }

    // Accessibilité des boutons
    li.querySelector('[data-action="edit"]').setAttribute('aria-label', `Modifier : ${title}`);
    li.querySelector('[data-action="delete"]').setAttribute('aria-label', `Supprimer : ${title}`);

    return li
}

// 2. Modification du titre en cas du changement de filtre
const STATUS_LABELS = {
  all: 'Toutes les tâches',
  todo: 'À faire',
  done: 'Terminées'
};

const CATEGORY_LABELS = {
  travail: 'Travail',
  personnel: 'Personnel',
  maison: 'Maison'
};

export function updateFilterTitle(status, category, count) {
  if (!filterTitle) return;

  const statusText = STATUS_LABELS[status] || 'Toutes les tâches';
  const categoryText = category ? (CATEGORY_LABELS[category] || category) : null;

  if (categoryText) {
    // Exemple : "Travail · Terminées (0)" ou "Travail · Toutes les tâches (3)"
    filterTitle.textContent = `${categoryText} · ${statusText} (${count})`;
  } else {
    // Exemple : "Toutes les tâches (3)", "À faire (3)", "Terminées (0)"
    filterTitle.textContent = `${statusText} (${count})`;
  }
}



// 3. Fonction principale d'affichage (appelée après chaque changement)
export function renderTasks(allTasks, filteredTasks) {
  taskList.innerHTML = '';

  if (allTasks.length === 0) {
    // Cas 1 : Le tableau est totalement vide (0 tâche créée)
    taskList.innerHTML = `
      <div class="task-list__div">
        <p>Aucune tâche à afficher.</p>
        <p>Clique sur « Ajouter une tâche » pour commencer.</p>
      </div>
    `;
  } else if (filteredTasks.length === 0) {
    // Cas 2 : Il y a des tâches, mais le filtre ou la recherche ne donne rien
    taskList.innerHTML = `
      <div class="task-list__div">
        <p>Aucune tâche à afficher.</p>
        <p>Change de filtre pour voir les autres tâches.</p>
      </div>
    `;
  } else {
    // Cas 3 : On affiche les tâches trouvées
    filteredTasks.forEach(task => taskList.append(createTaskElement(task)));
  }

  updateStats(allTasks);
}


function updateStats(allTasks){
    const total = allTasks?.length
    const doneCount = allTasks?.filter(t => t.done)?.length;
    const todoCount = total - doneCount;

    document.querySelectorAll('[data-count="all"]').forEach(el => el.textContent = total);
    document.querySelectorAll('[data-count="done"]').forEach(el => el.textContent = doneCount);
    document.querySelectorAll('[data-count="todo"]').forEach(el => el.textContent = todoCount);

    const workEl = document.querySelector('[data-count="travail"]');
    const personalEl = document.querySelector('[data-count="personnel"]');
    const homeEl = document.querySelector('[data-count="maison"]');

    if(workEl) workEl.textContent = allTasks.filter(t => t.category === 'travail').length
    if(personalEl) personalEl.textContent = allTasks.filter(t => t.category === 'personnel').length
    if(homeEl) homeEl.textContent = allTasks.filter(t => t.category === 'maison').length

    const percent = total > 0 ? Math.round((doneCount / total) * 100) : 0

    if(progressBar){
        progressBar.max = total > 0 ? total : 1
        progressBar.value = doneCount;
    }
    if(progressPercent) progressPercent.textContent = `${percent}%`;
    if(progressText) progressText.textContent = `${doneCount} tâche(s) terminée(s) sur ${total}`;
}