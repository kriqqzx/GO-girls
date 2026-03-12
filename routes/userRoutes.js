const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { isAuthenticated } = require('../middleware/authMiddleware');

// Профиль пользователя
router.get('/profile', isAuthenticated, userController.getProfile);

// Редактирование профиля
router.get('/edit-profile', isAuthenticated, userController.editProfile);
router.put('/update-profile', isAuthenticated, userController.updateProfile);

// Сохранение мероприятий
router.post('/save-event/:id', isAuthenticated, userController.saveEvent);
router.delete(
  '/remove-saved-event/:id',
  isAuthenticated,
  userController.removeSavedEvent
);

module.exports = router;
