const express = require('express');
const router = express.Router();

const taskController = require('../controller/task-controller');
const { requireLogin } = require('../middleware/auth-middleware');

router.get('/', requireLogin, taskController.getTasks);

router.get('/aufgaben/neu', requireLogin, taskController.getNewTask);

router.post('/aufgaben/neu', requireLogin, taskController.createTask);

router.post('/aufgaben/:id/erledigt', requireLogin, taskController.completeTask);

router.post('/aufgaben/:id/loeschen', requireLogin, taskController.deleteTask);
router.post('/aufgaben/:id/zuweisen', requireLogin, taskController.updateAssignment);

module.exports = router;