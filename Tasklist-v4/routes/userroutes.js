const express = require('express');
const router = express.Router();

const userController = require('../controller/user-controller');
const { requireAdmin } = require('../middleware/auth-middleware');

router.get('/registrieren', userController.getRegistration);
router.post('/registrieren', userController.registerUser);
router.get('/benutzer', requireAdmin, userController.getUsers);
router.post('/benutzer/:id/rolle', requireAdmin, userController.updateRole);

module.exports = router;
