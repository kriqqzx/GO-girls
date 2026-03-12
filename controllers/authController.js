const User = require('../models/User');

// Регистрация пользователя
exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, confirmPassword } =
      req.body;

    // Проверка совпадения паролей
    if (password !== confirmPassword) {
      req.flash('error_msg', 'Пароли не совпадают');
      return res.redirect('/register');
    }

    // Проверка существования пользователя
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      req.flash('error_msg', 'Пользователь с таким email уже существует');
      return res.redirect('/register');
    }

    // Создание пользователя
    await User.create({
      firstName,
      lastName,
      email,
      phone,
      password,
    });

    req.flash(
      'success_msg',
      'Регистрация прошла успешно! Теперь вы можете войти'
    );
    res.redirect('/login');
  } catch (error) {
    console.error('Ошибка регистрации:', error);
    req.flash('error_msg', 'Произошла ошибка при регистрации');
    res.redirect('/register');
  }
};

// Вход в систему
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Поиск пользователя
    const user = await User.findOne({ where: { email } });
    if (!user) {
      req.flash('error_msg', 'Неверный email или пароль');
      return res.redirect('/login');
    }

    // Проверка пароля
    const isMatch = await user.validPassword(password);
    if (!isMatch) {
      req.flash('error_msg', 'Неверный email или пароль');
      return res.redirect('/login');
    }

    // Сохранение в сессии
    req.session.user = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      photo: user.photo,
      role: user.role,
      savedEvents: user.savedEvents,
    };

    req.flash('success_msg', 'Вы успешно вошли в систему');
    res.redirect('/user/profile');
  } catch (error) {
    console.error('Ошибка входа:', error);
    req.flash('error_msg', 'Произошла ошибка при входе');
    res.redirect('/login');
  }
};

// Выход из системы
exports.logout = (req, res) => {
  req.session.destroy();
  res.redirect('/');
};
