// js/ui.js

const taskList = document.querySelector('#task-list');
const taskTemplate = document.querySelector('#task-template');
const progressBar = document.querySelector('#progress-bar');
const progressPercent = document.querySelector('#progress-percent');
const progressText = document.querySelector('#progress-text');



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

// 2. Fonction principale d'affichage (appelée après chaque changement)
export function renderTasks(allTasks, filteredTasks){
    taskList.innerHTML = '';

    if(filteredTasks.length === 0){
        taskList.innerHTML = `
            <div class="task-list__div">
                <p>Aucune tâche à afficher.</p>
                <p>Clique sur « Ajouter une tâche » pour commencer.</p>
            </div>
        `        
    }else{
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

    const workEl = document.querySelector('[data-count="work"]');
    const personalEl = document.querySelector('[data-count="personal"]');
    const homeEl = document.querySelector('[data-count="home"]');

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