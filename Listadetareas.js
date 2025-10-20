

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const STORAGE_FILE = path.join(__dirname, 'tasks.json');


function Task(data) {
    this.id = data.id || generateId();
    this.title = data.title;
    this.description = data.description || '';
    this.status = data.status || 'Pendiente';
    this.difficulty = parseInt(data.difficulty, 10) || 1;
    this.dueDate = data.dueDate ? new Date(data.dueDate) : null;
    this.creationDate = data.creationDate ? new Date(data.creationDate) : new Date();
    this.lastEditedDate = data.lastEditedDate ? new Date(data.lastEditedDate) : new Date();
}

Task.prototype.formatDate = function(date) {
    if (!date) return 'Sin datos';
    const d = (date instanceof Date) ? date : new Date(date);
    return d.toLocaleString('es-AR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

Task.prototype.getDifficultyStars = function() {
    const value = Math.max(1, Math.min(5, parseInt(this.difficulty, 10) || 1));
    return '⭐'.repeat(value);
};


function TaskManager(storageFile) {
    this.storageFile = storageFile;
    this.tasks = [];
    this._ensureStorage();
    this._load();
}

TaskManager.prototype._ensureStorage = function() {
    try {
        if (!fs.existsSync(this.storageFile)) {
            fs.writeFileSync(this.storageFile, JSON.stringify({ tasks: [] }, null, 2), 'utf8');
        }
    } catch (e) {
        console.error('Error creando storage:', e.message);
    }
};

TaskManager.prototype._load = function() {
    try {
        const raw = fs.readFileSync(this.storageFile, 'utf8');
        const obj = JSON.parse(raw);
        this.tasks = (obj.tasks || []).map(t => new Task(t));
    } catch (e) {
        console.error('Error cargando tareas:', e.message);
        this.tasks = [];
    }
};

TaskManager.prototype._save = function() {
    try {
        fs.writeFileSync(this.storageFile, JSON.stringify({ tasks: this.tasks }, null, 2), 'utf8');
    } catch (e) {
        console.error('Error guardando tareas:', e.message);
    }
};

TaskManager.prototype.fetchTasks = function() {
    this._load();
    return this.tasks;
};

TaskManager.prototype.addTask = function(data) {
    const t = new Task({ title: data.title, description: data.description, difficulty: data.difficulty || 1, dueDate: data.dueDate });
    this.tasks.push(t);
    this._save();
    return t;
};

TaskManager.prototype.updateTask = function(id, updates) {
    const idx = this.tasks.findIndex(x => x.id === id);
    if (idx === -1) throw new Error('Tarea no encontrada');
    const task = this.tasks[idx];
    if (updates.title !== undefined) task.title = updates.title;
    if (updates.description !== undefined) task.description = updates.description;
    if (updates.status !== undefined) task.status = updates.status;
    if (updates.difficulty !== undefined) task.difficulty = updates.difficulty;
    if (updates.dueDate !== undefined) task.dueDate = updates.dueDate ? new Date(updates.dueDate) : null;
    task.lastEditedDate = new Date();
    this._save();
    return task;
};

TaskManager.prototype.deleteTask = function(id) {
    const idx = this.tasks.findIndex(x => x.id === id);
    if (idx === -1) throw new Error('Tarea no encontrada');
    const removed = this.tasks.splice(idx, 1)[0];
    this._save();
    return removed;
};


function App(storageFile) {
    this.taskManager = new TaskManager(storageFile);
    this.rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    this.question = (q) => new Promise(res => this.rl.question(q, ans => res(ans)));
}

App.prototype.showModal = function(message) {
    console.log('\n--- MENSAJE ---');
    console.log(message);
    console.log('---------------\n');
};

App.prototype.mainMenu = async function() {
    console.log('\n--- Menú Principal ---');
    console.log('1. Ver Mis Tareas');
    console.log('2. Buscar una Tarea');
    console.log('3. Agregar una Tarea');
    console.log('0. Salir');
    const choice = await this.question('Selecciona una opción: ');
    return choice.trim();
};

App.prototype.handleMainMenu = async function() {
    while (true) {
        const choice = await this.mainMenu();
        switch (choice) {
            case '1': await this.handleViewTasksMenu(); break;
            case '2': await this.handleSearchTasksMenu(); break;
            case '3': await this.handleAddTask(); break;
            case '0': this.rl.close(); return;
            default: this.showModal('Opción no válida. Inténtalo de nuevo.'); break;
        }
    }
};

App.prototype.handleViewTasksMenu = async function() {
    console.log('\n--- Ver Mis Tareas ---');
    console.log('1. Ver todas las tareas');
    console.log('2. Ver tareas Pendientes');
    console.log('3. Ver tareas En Curso');
    console.log('4. Ver tareas Terminadas');
    console.log('0. Volver al menú principal');
    const choice = await this.question('Selecciona una opción de filtro: ');
    let filterStatus = 'all';
    switch (choice.trim()) {
        case '1': filterStatus = 'all'; break;
        case '2': filterStatus = 'Pendiente'; break;
        case '3': filterStatus = 'En Curso'; break;
        case '4': filterStatus = 'Terminada'; break;
        case '0': return;
        default: this.showModal('Opción no válida. Volviendo al menú principal.'); return;
    }
    await this.listTasks(filterStatus);
};

App.prototype.handleSearchTasksMenu = async function() {
    const searchTerm = await this.question('Ingresa una palabra clave para buscar: ');
    await this.listTasks('all', searchTerm.trim());
};

App.prototype.listTasks = async function(filterStatus, searchTerm) {
    const tasks = this.taskManager.fetchTasks();
    const filtered = tasks.filter(task => {
        const matchesSearch = searchTerm ? task.title.toLowerCase().includes(searchTerm.toLowerCase()) : true;
        const matchesFilter = filterStatus === 'all' || task.status === filterStatus;
        return matchesSearch && matchesFilter;
    });

    console.log('\n--- Listado de Tareas ---');
    if (filtered.length === 0) console.log('No se encontraron tareas.');
    else filtered.forEach((t, i) => console.log(`${i + 1}. ${t.title} [${t.status}] (id: ${t.id})`));

    const choice = await this.question('\nIngresa el número de una tarea para ver detalles (0 para volver): ');
    const idx = parseInt(choice, 10) - 1;
    if (!isNaN(idx) && idx >= 0 && idx < filtered.length) {
        await this.handleTaskDetails(filtered[idx]);
    } else if (choice.trim() === '0') return;
    else this.showModal('Opción no válida. Volviendo...');
};

App.prototype.handleAddTask = async function() {
    const title = await this.question('Título de la tarea (obligatorio): ');
    if (!title.trim()) { this.showModal('El título es obligatorio.'); return; }
    const description = await this.question('Descripción (opcional): ');
    const dueDateInput = await this.question('Fecha de vencimiento (YYYY-MM-DD) (opcional): ');
    const diff = await this.question('Dificultad (1-5) [1]: ');
    const dueDate = dueDateInput.trim() ? new Date(dueDateInput.trim()) : null;
    const difficulty = diff.trim() ? parseInt(diff, 10) : 1;
    try {
        const t = this.taskManager.addTask({ title: title.trim(), description: description.trim(), dueDate: dueDate, difficulty: difficulty });
        this.showModal('Tarea creada con id: ' + t.id);
    } catch (e) { console.error(e); this.showModal('Error al crear la tarea.'); }
};

App.prototype.handleTaskDetails = async function(task) {
    console.log('\n--- Detalles de la Tarea ---');
    console.log('Título:', task.title);
    console.log('Descripción:', task.description || 'Sin datos');
    console.log('Estado:', task.status);
    console.log('Dificultad:', task.getDifficultyStars());
    console.log('Creada:', task.formatDate(task.creationDate));
    console.log('Última edición:', task.formatDate(task.lastEditedDate));
    console.log('Vencimiento:', task.formatDate(task.dueDate));

    const choice = await this.question("\n'e' para editar, 'd' para eliminar, cualquier otra para volver: ");
    if (choice.trim().toLowerCase() === 'e') await this.handleEditTask(task);
    else if (choice.trim().toLowerCase() === 'd') await this.handleDeleteTask(task);
};

App.prototype.handleEditTask = async function(task) {
    console.log('\n--- Editar Tarea ---');
    const newTitle = await this.question(`Nuevo título (ENTER para mantener: ${task.title}): `);
    const newDescription = await this.question(`Nueva descripción (ENTER para mantener): `);
    const newStatus = await this.question('Nuevo estado (Pendiente/En Curso/Terminada) (ENTER para mantener): ');
    const newDiff = await this.question('Nueva dificultad (1-5) (ENTER para mantener): ');
    const newDue = await this.question('Nueva fecha de vencimiento (YYYY-MM-DD) (ENTER para mantener): ');

    const updates = {};
    if (newTitle.trim()) updates.title = newTitle.trim();
    if (newDescription.trim()) updates.description = newDescription.trim();
    if (newStatus.trim()) updates.status = newStatus.trim();
    if (newDiff.trim()) updates.difficulty = parseInt(newDiff.trim(), 10);
    if (newDue.trim()) updates.dueDate = new Date(newDue.trim());

    try {
        this.taskManager.updateTask(task.id, updates);
        this.showModal('Tarea actualizada.');
    } catch (e) { console.error(e); this.showModal('Error al actualizar la tarea.'); }
};

App.prototype.handleDeleteTask = async function(task) {
    const confirm = await this.question(`¿Confirma eliminar "${task.title}"? (s/n): `);
    if (confirm.trim().toLowerCase() === 's') {
        try { this.taskManager.deleteTask(task.id); this.showModal('Tarea eliminada.'); }
        catch (e) { console.error(e); this.showModal('Error al eliminar.'); }
    } else this.showModal('Operación cancelada.');
};


function generateId() {
    return Math.random().toString(36).slice(2, 9);
}

if (require.main === module) {
    (async () => {
        const app = new App(STORAGE_FILE);
        await app.handleMainMenu();
    })();
}
