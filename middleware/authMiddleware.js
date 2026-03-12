// Проверка аутентификации
exports.isAuthenticated = (req, res, next) => {
  if (req.session.user) {
    return next();
  }
  req.flash('error_msg', 'Пожалуйста, войдите в систему');
  res.redirect('/login');
};

// Проверка роли администратора
exports.isAdmin = (req, res, next) => {
  if (req.session.user && req.session.user.role === 'admin') {
    return next();
  }
  req.flash('error_msg', 'У вас нет прав администратора');
  res.redirect('/');
};
