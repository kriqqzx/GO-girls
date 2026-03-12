const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAuthenticated, isAdmin } = require('../middleware/authMiddleware');

// Все маршруты требуют аутентификации и прав администратора
router.use(isAuthenticated, isAdmin);

// Админ панель
router.get('/', adminController.getDashboard);

// Управление пользователями
router.get('/users', adminController.getUsers);
router.get('/users/:id/edit', adminController.editUser);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// Управление мероприятиями
router.get('/events', adminController.getEvents);
router.get('/events/new', (req, res) => {
  res.render('admin/new-event', { title: 'Создание мероприятия' });
});
router.post('/events', adminController.createEvent);
router.get('/events/:id/edit', adminController.editEvent);
router.put('/events/:id', adminController.updateEvent);
router.delete('/events/:id', adminController.deleteEvent);

// Заявки на поиск компании
