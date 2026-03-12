const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const fileUpload = require('express-fileupload');
const methodOverride = require('method-override');
const path = require('path');
const bcrypt = require('bcryptjs');
const fs = require('fs');

const app = express();
const PORT = 3000;

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));
app.use(fileUpload());
app.use(express.static('public'));

// Session
app.use(
  session({
    secret: 'go-girls-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 },
  })
);

app.use(flash());

// Global variables
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.error = req.flash('error');
  res.locals.user = req.session.user || null;
  res.locals.isAdmin = req.session.user
    ? req.session.user.role === 'admin'
    : false;
  next();
});

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Database simulation - пустой массив
let users = [];
let events = [];
let companyRequests = [];

// Middleware
const isAuthenticated = (req, res, next) => {
  if (req.session.user) return next();
  req.flash('error_msg', 'Пожалуйста, войдите в систему');
  res.redirect('/login');
};

const isAdmin = (req, res, next) => {
  if (req.session.user && req.session.user.role === 'admin') return next();
  req.flash('error_msg', 'У вас нет прав администратора');
  res.redirect('/');
};

// Создаем правильный хеш для пароля "admin123"
async function createAdminHash() {
  try {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash('admin123', salt);
    console.log(
      'Создан новый хеш для admin123:',
      hash.substring(0, 20) + '...'
    );
    return hash;
  } catch (error) {
    console.error('Ошибка создания хеша:', error);
    // Используем заранее проверенный рабочий хеш
    return '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';
  }
}

// Инициализация данных при запуске
async function initializeData() {
  console.log('Инициализация данных...');

  // Создаем правильный хеш для администратора
  const adminPasswordHash = await createAdminHash();

  users = [
    {
      id: 1,
      firstName: 'Админ',
      lastName: 'Системы',
      email: 'admin@gg.com',
      phone: '+79999999999',
      password: adminPasswordHash,
      photo: null,
      role: 'admin',
      savedEvents: [1, 2],
    },
  ];

  // Создаем тестовые мероприятия
  events = [
    {
      id: 1,
      title: 'Воркшоп по программированию',
      description:
        'Практический воркшоп по основам веб-разработки для начинающих.',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      location: 'IT-центр, ул. Технологическая, 15',
      category: 'Образование',
      maxParticipants: 30,
      currentParticipants: 15,
      organizer: 'IT-сообщество Go Girls',
      contactEmail: 'events@gogirls.com',
      status: 'active',
    },
    {
      id: 2,
      title: 'Йога в парке',
      description:
        'Групповое занятие йогой на свежем воздухе для всех уровней подготовки.',
      date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      location: 'Центральный парк',
      category: 'Спорт',
      maxParticipants: 25,
      currentParticipants: 20,
      organizer: 'Спортивный клуб Go Girls',
      contactEmail: 'sport@gogirls.com',
      status: 'active',
    },
    {
      id: 3,
      title: 'Карьерная консультация',
      description:
        'Индивидуальные консультации по построению карьеры в IT-сфере.',
      date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      location: 'Бизнес-центр, ул. Карьерная, 10',
      category: 'Карьера',
      maxParticipants: 15,
      currentParticipants: 8,
      organizer: 'Карьерный центр Go Girls',
      contactEmail: 'career@gogirls.com',
      status: 'active',
    },
  ];

  console.log('Данные инициализированы');
  console.log('Администратор: admin@gg.com / admin123');

  // Проверяем, что хеш работает
  const testMatch = await bcrypt.compare('admin123', adminPasswordHash);
  console.log(`Проверка пароля: admin123 совпадает? ${testMatch}`);
}

// Routes

// Home
app.get('/', (req, res) => {
  res.render('home', {
    title: 'Go Girls - Главная',
    events: events.slice(0, 3),
  });
});

// Auth routes
app.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/user/profile');
  res.render('auth/login', { title: 'Вход в систему' });
});

app.get('/register', (req, res) => {
  if (req.session.user) return res.redirect('/user/profile');
  res.render('auth/register', { title: 'Регистрация' });
});

app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Попытка входа для:', email);

    const user = users.find((u) => u.email === email);

    if (!user) {
      console.log('Пользователь НЕ найден');
      req.flash('error_msg', 'Неверный email или пароль');
      return res.redirect('/login');
    }

    console.log('Найден пользователь:', user.email);

    // Сравниваем пароль с хешем
    const isMatch = await bcrypt.compare(password, user.password);
    console.log(
      `Проверка пароля "${password}": ${
        isMatch ? '✓ совпадает' : '✗ не совпадает'
      }`
    );

    if (!isMatch) {
      // Покажем реальный хеш для отладки
      console.log(
        'Хеш в базе (первые 30 символов):',
        user.password.substring(0, 30) + '...'
      );
      console.log(
        'Для отладки: попробуйте зарегистрировать нового пользователя'
      );

      req.flash('error_msg', 'Неверный email или пароль');
      return res.redirect('/login');
    }

    req.session.user = {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      photo: user.photo,
      role: user.role,
      savedEvents: user.savedEvents || [],
    };

    req.flash('success_msg', 'Вы успешно вошли в систему');
    console.log('Успешный вход для:', user.email);
    res.redirect('/user/profile');
  } catch (error) {
    console.error('Login error:', error);
    req.flash('error_msg', 'Ошибка входа');
    res.redirect('/login');
  }
});

app.post('/register', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password, confirmPassword } =
      req.body;

    if (password !== confirmPassword) {
      req.flash('error_msg', 'Пароли не совпадают');
      return res.redirect('/register');
    }

    if (users.find((u) => u.email === email)) {
      req.flash('error_msg', 'Пользователь с таким email уже существует');
      return res.redirect('/register');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = {
      id: users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 2,
      firstName,
      lastName,
      email,
      phone,
      password: hashedPassword,
      photo: null,
      role: 'user',
      savedEvents: [],
    };

    users.push(newUser);
    console.log(`Зарегистрирован новый пользователь: ${email}`);
    req.flash(
      'success_msg',
      'Регистрация прошла успешно! Теперь вы можете войти'
    );
    res.redirect('/login');
  } catch (error) {
    console.error('Register error:', error);
    req.flash('error_msg', 'Ошибка регистрации');
    res.redirect('/register');
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/');
});

// User routes
app.get('/user/profile', isAuthenticated, (req, res) => {
  const user = users.find((u) => u.id === req.session.user.id);
  if (!user) {
    req.session.destroy();
    return res.redirect('/login');
  }

  const savedEvents = events.filter((e) => user.savedEvents.includes(e.id));

  res.render('user/profile', {
    title: 'Мой профиль',
    user: user,
    savedEvents: savedEvents,
  });
});

app.get('/user/edit-profile', isAuthenticated, (req, res) => {
  const user = users.find((u) => u.id === req.session.user.id);
  if (!user) {
    req.session.destroy();
    return res.redirect('/login');
  }

  res.render('user/edit-profile', {
    title: 'Редактирование профиля',
    user: user,
  });
});

app.put('/user/update-profile', isAuthenticated, async (req, res) => {
  try {
    const { firstName, lastName, email, phone } = req.body;
    const userId = req.session.user.id;
    const userIndex = users.findIndex((u) => u.id === userId);

    if (userIndex === -1) {
      req.session.destroy();
      req.flash('error_msg', 'Пользователь не найден');
      return res.redirect('/login');
    }

    if (email !== req.session.user.email) {
      const existingUser = users.find(
        (u) => u.email === email && u.id !== userId
      );
      if (existingUser) {
        req.flash(
          'error_msg',
          'Этот email уже используется другим пользователем'
        );
        return res.redirect('/user/edit-profile');
      }
    }

    let photoPath = users[userIndex].photo;
    if (req.files && req.files.photo) {
      const uploadDir = path.join(__dirname, 'public/uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      if (photoPath && photoPath.startsWith('/uploads/')) {
        const oldPhotoPath = path.join(__dirname, 'public', photoPath);
        if (fs.existsSync(oldPhotoPath)) {
          fs.unlinkSync(oldPhotoPath);
        }
      }

      const photo = req.files.photo;
      const fileName = `user_${userId}_${Date.now()}${path.extname(
        photo.name
      )}`;
      const filePath = path.join(uploadDir, fileName);
      await photo.mv(filePath);
      photoPath = `/uploads/${fileName}`;
    }

    users[userIndex] = {
      ...users[userIndex],
      firstName,
      lastName,
      email,
      phone,
      photo: photoPath,
    };

    req.session.user = {
      ...req.session.user,
      firstName,
      lastName,
      email,
      phone,
      photo: photoPath,
    };

    req.flash('success_msg', 'Профиль успешно обновлен');
    res.redirect('/user/profile');
  } catch (error) {
    console.error('Update profile error:', error);
    req.flash('error_msg', 'Ошибка обновления профиля');
    res.redirect('/user/edit-profile');
  }
});

// Events routes
app.get('/events', (req, res) => {
  const { category, search } = req.query;
  let filteredEvents = [...events];

  if (category && category !== 'all') {
    filteredEvents = filteredEvents.filter((e) => e.category === category);
  }

  if (search) {
    filteredEvents = filteredEvents.filter(
      (e) =>
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        e.description.toLowerCase().includes(search.toLowerCase())
    );
  }

  const categories = [...new Set(events.map((e) => e.category))];

  res.render('events/catalog', {
    title: 'Каталог мероприятий',
    events: filteredEvents,
    categories: categories,
    currentCategory: category || 'all',
    search: search || '',
  });
});

app.get('/events/:id', (req, res) => {
  const event = events.find((e) => e.id === parseInt(req.params.id));
  if (!event) {
    req.flash('error_msg', 'Мероприятие не найдено');
    return res.redirect('/events');
  }

  let isSaved = false;
  if (req.session.user) {
    const user = users.find((u) => u.id === req.session.user.id);
    isSaved = user && user.savedEvents.includes(event.id);
  }

  res.render('events/event-detail', {
    title: event.title,
    event: event,
    isSaved: isSaved,
  });
});

app.post('/events/:id/save', isAuthenticated, (req, res) => {
  try {
    const userId = req.session.user.id;
    const eventId = parseInt(req.params.id);
    const userIndex = users.findIndex((u) => u.id === userId);

    if (userIndex === -1) {
      req.session.destroy();
      return res.redirect('/login');
    }

    if (!users[userIndex].savedEvents.includes(eventId)) {
      users[userIndex].savedEvents.push(eventId);
      req.session.user.savedEvents = users[userIndex].savedEvents;
      req.flash('success_msg', 'Мероприятие добавлено в сохраненные');
    } else {
      req.flash('info_msg', 'Мероприятие уже в сохраненных');
    }

    res.redirect(`/events/${eventId}`);
  } catch (error) {
    req.flash('error_msg', 'Ошибка сохранения мероприятия');
    res.redirect('/events');
  }
});

app.delete('/events/:id/remove', isAuthenticated, (req, res) => {
  try {
    const userId = req.session.user.id;
    const eventId = parseInt(req.params.id);
    const userIndex = users.findIndex((u) => u.id === userId);

    if (userIndex === -1) {
      req.session.destroy();
      return res.redirect('/login');
    }

    users[userIndex].savedEvents = users[userIndex].savedEvents.filter(
      (id) => id !== eventId
    );
    req.session.user.savedEvents = users[userIndex].savedEvents;

    req.flash('success_msg', 'Мероприятие удалено из сохраненных');
    res.redirect('/user/profile');
  } catch (error) {
    req.flash('error_msg', 'Ошибка удаления мероприятия');
    res.redirect('/user/profile');
  }
});

app.post('/events/:id/apply', isAuthenticated, (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    const eventIndex = events.findIndex((e) => e.id === eventId);

    if (eventIndex === -1) {
      req.flash('error_msg', 'Мероприятие не найдено');
      return res.redirect('/events');
    }

    if (
      events[eventIndex].currentParticipants >=
      events[eventIndex].maxParticipants
    ) {
      req.flash('error_msg', 'На это мероприятие уже нет свободных мест');
      return res.redirect(`/events/${eventId}`);
    }

    events[eventIndex].currentParticipants += 1;
    req.flash('success_msg', 'Заявка на мероприятие успешно подана');
    res.redirect(`/events/${eventId}`);
  } catch (error) {
    req.flash('error_msg', 'Ошибка подачи заявки');
    res.redirect('/events');
  }
});

// Company routes
app.get('/company/search', isAuthenticated, (req, res) => {
  res.render('company/search', { title: 'Поиск компании' });
});

app.post('/company/request', isAuthenticated, (req, res) => {
  try {
    const { interests, description, contactPreference } = req.body;

    companyRequests.push({
      id: companyRequests.length + 1,
      userId: req.session.user.id,
      interests,
      description,
      contactPreference,
      status: 'pending',
      createdAt: new Date(),
    });

    req.flash('success_msg', 'Заявка на поиск компании успешно подана');
    res.redirect('/company/search');
  } catch (error) {
    req.flash('error_msg', 'Ошибка подачи заявки');
    res.redirect('/company/search');
  }
});

// Admin routes
app.get('/admin', isAuthenticated, isAdmin, (req, res) => {
  res.render('admin/dashboard', {
    title: 'Админ панель',
    usersCount: users.length,
    eventsCount: events.length,
    pendingRequestsCount: companyRequests.filter((r) => r.status === 'pending')
      .length,
    recentUsers: users.slice(-5).reverse(),
    recentEvents: events.slice(-5).reverse(),
  });
});

app.get('/admin/users', isAuthenticated, isAdmin, (req, res) => {
  res.render('admin/users', {
    title: 'Управление пользователями',
    users: users,
  });
});

app.get('/admin/users/:id/edit', isAuthenticated, isAdmin, (req, res) => {
  const user = users.find((u) => u.id === parseInt(req.params.id));
  if (!user) {
    req.flash('error_msg', 'Пользователь не найден');
    return res.redirect('/admin/users');
  }

  res.render('admin/edit-user', {
    title: 'Редактирование пользователя',
    user: user,
  });
});

app.put('/admin/users/:id', isAuthenticated, isAdmin, (req, res) => {
  try {
    const { firstName, lastName, email, phone, role } = req.body;
    const userId = parseInt(req.params.id);
    const userIndex = users.findIndex((u) => u.id === userId);

    if (userIndex === -1) {
      req.flash('error_msg', 'Пользователь не найден');
      return res.redirect('/admin/users');
    }

    if (email !== users[userIndex].email) {
      const existingUser = users.find(
        (u) => u.email === email && u.id !== userId
      );
      if (existingUser) {
        req.flash(
          'error_msg',
          'Этот email уже используется другим пользователем'
        );
        return res.redirect(`/admin/users/${userId}/edit`);
      }
    }

    users[userIndex] = {
      ...users[userIndex],
      firstName,
      lastName,
      email,
      phone,
      role,
    };

    if (userId === req.session.user.id) {
      req.session.user = {
        ...req.session.user,
        firstName,
        lastName,
        email,
        phone,
        role,
      };
    }

    req.flash('success_msg', 'Данные пользователя успешно обновлены');
    res.redirect('/admin/users');
  } catch (error) {
    req.flash('error_msg', 'Ошибка обновления пользователя');
    res.redirect(`/admin/users/${req.params.id}/edit`);
  }
});

app.delete('/admin/users/:id', isAuthenticated, isAdmin, (req, res) => {
  try {
    const userId = parseInt(req.params.id);

    if (userId === req.session.user.id) {
      req.flash('error_msg', 'Вы не можете удалить свой собственный аккаунт');
      return res.redirect('/admin/users');
    }

    users = users.filter((u) => u.id !== userId);
    req.flash('success_msg', 'Пользователь успешно удален');
    res.redirect('/admin/users');
  } catch (error) {
    req.flash('error_msg', 'Ошибка удаления пользователя');
    res.redirect('/admin/users');
  }
});

app.get('/admin/events', isAuthenticated, isAdmin, (req, res) => {
  res.render('admin/events', {
    title: 'Управление мероприятиями',
    events: events,
  });
});

app.get('/admin/events/new', isAuthenticated, isAdmin, (req, res) => {
  res.render('admin/new-event', { title: 'Создание мероприятия' });
});

app.post('/admin/events', isAuthenticated, isAdmin, (req, res) => {
  try {
    const {
      title,
      description,
      date,
      location,
      category,
      maxParticipants,
      organizer,
      contactEmail,
    } = req.body;

    const newId =
      events.length > 0 ? Math.max(...events.map((e) => e.id)) + 1 : 1;

    events.push({
      id: newId,
      title,
      description,
      date: new Date(date),
      location,
      category,
      maxParticipants: parseInt(maxParticipants),
      currentParticipants: 0,
      organizer,
      contactEmail,
      status: 'active',
    });

    req.flash('success_msg', 'Мероприятие успешно создано');
    res.redirect('/admin/events');
  } catch (error) {
    console.error('Create event error:', error);
    req.flash('error_msg', 'Ошибка создания мероприятия');
    res.redirect('/admin/events/new');
  }
});

app.get('/admin/events/:id/edit', isAuthenticated, isAdmin, (req, res) => {
  const event = events.find((e) => e.id === parseInt(req.params.id));
  if (!event) {
    req.flash('error_msg', 'Мероприятие не найдено');
    return res.redirect('/admin/events');
  }

  res.render('admin/edit-event', {
    title: 'Редактирование мероприятия',
    event: event,
  });
});

app.put('/admin/events/:id', isAuthenticated, isAdmin, (req, res) => {
  try {
    const {
      title,
      description,
      date,
      location,
      category,
      maxParticipants,
      currentParticipants,
      organizer,
      contactEmail,
      status,
    } = req.body;
    const eventId = parseInt(req.params.id);
    const eventIndex = events.findIndex((e) => e.id === eventId);

    if (eventIndex === -1) {
      req.flash('error_msg', 'Мероприятие не найдено');
      return res.redirect('/admin/events');
    }

    events[eventIndex] = {
      ...events[eventIndex],
      title,
      description,
      date: new Date(date),
      location,
      category,
      maxParticipants: parseInt(maxParticipants),
      currentParticipants: parseInt(currentParticipants),
      organizer,
      contactEmail,
      status,
    };

    req.flash('success_msg', 'Мероприятие успешно обновлено');
    res.redirect('/admin/events');
  } catch (error) {
    console.error('Update event error:', error);
    req.flash('error_msg', 'Ошибка обновления мероприятия');
    res.redirect(`/admin/events/${req.params.id}/edit`);
  }
});

app.delete('/admin/events/:id', isAuthenticated, isAdmin, (req, res) => {
  try {
    const eventId = parseInt(req.params.id);
    events = events.filter((e) => e.id !== eventId);

    users.forEach((user) => {
      user.savedEvents = user.savedEvents.filter((id) => id !== eventId);
    });

    req.flash('success_msg', 'Мероприятие успешно удалено');
    res.redirect('/admin/events');
  } catch (error) {
    req.flash('error_msg', 'Ошибка удаления мероприятия');
    res.redirect('/admin/events');
  }
});

app.get('/admin/company-requests', isAuthenticated, isAdmin, (req, res) => {
  const requestsWithUsers = companyRequests.map((request) => {
    const user = users.find((u) => u.id === request.userId);
    return {
      ...request,
      user: user
        ? {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
          }
        : null,
    };
  });

  res.render('admin/company-requests', {
    title: 'Заявки на поиск компании',
    requests: requestsWithUsers,
  });
});

app.put(
  '/admin/company-requests/:id/status',
  isAuthenticated,
  isAdmin,
  (req, res) => {
    try {
      const { status } = req.body;
      const requestId = parseInt(req.params.id);
      const requestIndex = companyRequests.findIndex((r) => r.id === requestId);

      if (requestIndex !== -1) {
        companyRequests[requestIndex].status = status;
      }

      req.flash('success_msg', 'Статус заявки обновлен');
      res.redirect('/admin/company-requests');
    } catch (error) {
      req.flash('error_msg', 'Ошибка обновления статуса');
      res.redirect('/admin/company-requests');
    }
  }
);

// 404 handler
app.use((req, res) => {
  res.status(404).send('Страница не найдена');
});

// Запуск сервера
app.listen(PORT, async () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log(`Перейдите по адресу: http://localhost:${PORT}`);
  console.log(`Тестовый администратор будет создан...`);

  // Инициализируем данные асинхронно
  await initializeData();

  console.log(`Готово! Попробуйте войти как admin@gg.com / admin123`);
  console.log(
    `Если не получается, зарегистрируйте нового пользователя через форму регистрации`
  );
});
