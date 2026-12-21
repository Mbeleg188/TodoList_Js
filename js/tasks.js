// js/tasks.js
import {loadTasks, saveTasks} from './storage.js';

let tasks = loadTasks();

// 2. Récupérer toutes les tâches (ou filtrées)
export function getTasks(){
    return tasks
}

// 3. Ajouter une tâche existante
export function addTask(title, category, date){
    const newTask = {
        id: Date.now(),
        title: title,
        category: category,
        date: date,
        done: false
    }
    tasks.unshift(newTask);
    saveTasks(tasks);
}

// 4. Modifier une tâche existante
export function updateTask(id, title, category, date){
    const task = tasks.find(t => t.id === id);

    if(task){
        task.title = title;
        task.category = category;
        task.date = date
        saveTasks(tasks);
    }
}

// 5. Cocher / Décocher une tâche
export function toggleTask(id){
    const task = tasks.find(t => t.id === id);

    if(task){
        task.done = !task.done;
        saveTasks(tasks);
    }
}

// 6. Supprimer une tâche par son id
export function deleteTask(id){
    tasks = tasks.filter(t => t.id !== id)
    saveTasks(tasks);
}

// 7. Supprimer toutes les tâches terminées (bouton Paramètres)
export function clearCompletedTasks(){
    tasks = tasks.filter(t => !t.done);
    saveTasks(tasks);
}

// 8. Récupérer les tâches filtrées (Statut + Catégorie + Recherche)
export function getFilteredTasks(status, category, search){
    return tasks.filter(task => {
        const matchStatus = 
            status === 'all' ||
            (status === 'done' && task.done) ||
            (status === 'todo' && !task.done);

        const matchCategory = 
            category === null ||
            category === task.category

        const matchSearch = 
            task.title.toLowerCase().includes(search.toLowerCase());

        return matchStatus && matchCategory && matchSearch
    });
}




