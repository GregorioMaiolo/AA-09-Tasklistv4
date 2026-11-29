const taskService = require('../service/task-service');
const userService = require('../service/user-service');

const isValidDate = (value) => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const isFutureDate = (value) => {
    const today = new Date();
    const todayString =
        `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    return value >= todayString;
};

const formatDate = (date) =>
    (date instanceof Date ? date : new Date(date)).toISOString().slice(0, 10);

const formatToday = () => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
};

const canManageTask = (task, user) =>
    user.role === 'admin' ||
    task.createdById === user.id ||
    task.assignedToId === user.id;

// Startseite anzeigen
exports.getTasks = async (req, res) => {
    try {
        const [tasks, users] = await Promise.all([
            taskService.getAllTasks(req.currentUser),
            req.currentUser.role === 'admin'
                ? userService.getAllUsers()
                : Promise.resolve([])
        ]);
        const viewTasks = tasks.map((task) => ({
            ...task,
            dueDate: formatDate(task.dueDate)
        }));

        res.render('index', { tasks: viewTasks, users });
    } catch (error) {
        console.error('Die Aufgaben konnten nicht aus der Datenbank geladen werden:', error);
        res.status(503).send('Die Aufgaben konnten nicht geladen werden. Die Datenbank ist momentan nicht erreichbar.');
    }
};

// Formular für neue Aufgabe anzeigen
exports.getNewTask = (req, res) => {
    res.render('new-task', {
        minDueDate: formatToday()
    });
};

// Neue Aufgabe erstellen
exports.createTask = async (req, res) => {
    const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
    const description = typeof req.body.description === 'string' ? req.body.description.trim() : '';
    const dueDate = req.body.dueDate;

    if (!title || !isValidDate(dueDate)) {
        return res.status(400).send('Ungültige Eingabe: Titel und ein gültiges Fälligkeitsdatum sind erforderlich.');
    }

    if (!isFutureDate(dueDate)) {
        return res.status(400).send('Ungültige Eingabe: Das Fälligkeitsdatum darf nicht in der Vergangenheit liegen.');
    }

    try {
        await taskService.createTask({
            title,
            description: description || null,
            dueDate: new Date(`${dueDate}T00:00:00.000Z`),
            done: false,
            createdById: req.currentUser.id,
            assignedToId: null
        });

        res.redirect('/');
    } catch (error) {
        console.error('Die Aufgabe konnte nicht gespeichert werden:', error);
        res.status(503).send('Die Aufgabe konnte nicht gespeichert werden. Die Datenbank ist momentan nicht erreichbar.');
    }
};

// Aufgabe als erledigt markieren
exports.completeTask = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).send('Ungültige Aufgaben-ID.');
    }

    try {
        const task = await taskService.getTaskById(id);
        if (!task) {
            return res.status(404).send('Aufgabe nicht gefunden.');
        }

        if (!canManageTask(task, req.currentUser)) {
            return res.status(403).send('Du bist nicht berechtigt, diese Aufgabe zu erledigen.');
        }

        await taskService.completeTask(id);
        res.redirect('/');
    } catch (error) {
        console.error('Die Aufgabe konnte nicht als erledigt markiert werden:', error);
        res.status(503).send('Die Aufgabe konnte nicht aktualisiert werden. Die Datenbank ist momentan nicht erreichbar.');
    }
};

// Aufgabe löschen
exports.deleteTask = async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).send('Ungültige Aufgaben-ID.');
    }

    try {
        const task = await taskService.getTaskById(id);
        if (!task) {
            return res.status(404).send('Aufgabe nicht gefunden.');
        }

        if (!canManageTask(task, req.currentUser)) {
            return res.status(403).send('Du bist nicht berechtigt, diese Aufgabe zu löschen.');
        }

        await taskService.deleteTask(id);
        res.redirect('/');
    } catch (error) {
        console.error('Die Aufgabe konnte nicht gelöscht werden:', error);
        res.status(503).send('Die Aufgabe konnte nicht gelöscht werden. Die Datenbank ist momentan nicht erreichbar.');
    }
};

exports.updateAssignment = async (req, res) => {
    const taskId = Number(req.params.id);
    const assignedToValue = typeof req.body.assignedToId === 'string'
        ? req.body.assignedToId
        : '';
    const assignedToId = assignedToValue === '' ? null : Number(assignedToValue);

    if (!Number.isInteger(taskId) || taskId <= 0) {
        return res.status(400).send('Ungültige Aufgaben-ID.');
    }

    if (assignedToId !== null && (!Number.isInteger(assignedToId) || assignedToId <= 0)) {
        return res.status(400).send('Ungültige Benutzerzuweisung.');
    }

    try {
        const task = await taskService.getTaskById(taskId);
        if (!task) {
            return res.status(404).send('Aufgabe nicht gefunden.');
        }

        if (task.done) {
            return res.status(409).send('Erledigte Aufgaben können nicht mehr zugewiesen werden.');
        }

        if (assignedToId !== null) {
            const assignedUser = await userService.getUserById(assignedToId);
            if (!assignedUser) {
                return res.status(404).send('Der ausgewählte Benutzer existiert nicht.');
            }
        }

        await taskService.updateAssignment(taskId, assignedToId);
        res.redirect('/');
    } catch (error) {
        console.error('Die Benutzerzuweisung konnte nicht gespeichert werden:', error);
        res.status(503).send('Die Benutzerzuweisung konnte nicht gespeichert werden. Die Datenbank ist momentan nicht erreichbar.');
    }
};
