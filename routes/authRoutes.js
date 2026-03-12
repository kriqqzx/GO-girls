const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Страница входа
router.get('/login', (req, res) => {
  if (req.session.user) {
    return res.redirect('/user/profile');
  }
  res.render('auth/login', { title: 'Вход в систему' });
});

// Страница регистрации
router.get('/register', (req, res) => {
  if (req.session.user) {
    return res.redirect('/user/profile');
  }
  res.render('auth/register', { title: 'Регистрация' });
});

// Вход
router.post('/login', authController.login);

// Регистрация
router.post('/register', authController.register);

// Выход
router.get('/logout', authController.logout);

module.exports = router;
