const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { isAuthenticated } = require('../middleware/authMiddleware');

// Каталог мероприятий
router.get('/', eventController.getEvents);

// Детальная страница мероприятия
router.get('/:id', eventController.getEventDetail);

// Подача заявки на мероприятие
router.post('/:id/apply', isAuthenticated, eventController.applyForEvent);

module.exports = router;
