const User = require('../models/User');
const Event = require('../models/Event');
const CompanyRequest = require('../models/CompanyRequest');

// Админ панель
exports.getDashboard = async (req, res) => {
  try {
    const usersCount = await User.count();
    const eventsCount = await Event.count();
    const pendingRequestsCount = await CompanyRequest.count({
      where: { status: 'pending' },
    });

    const recentUsers = await User.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5,
    });

    const recentEvents = await Event.findAll({
      order: [['createdAt', 'DESC']],
      limit: 5,
    });

    res.render('admin/dashboard', {
      title: 'Админ панель',
      usersCount: usersCount,
      eventsCount: eventsCount,
      pendingRequestsCount: pendingRequestsCount,
      recentUsers: recentUsers,
      recentEvents: recentEvents,
    });
  } catch (error) {
    console.error('Ошибка загрузки админ панели:', error);
    req.flash('error_msg', 'Ошибка загрузки админ панели');
    res.redirect('/');
  }
};

// Список пользователей
exports.getUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      order: [['createdAt', 'DESC']],
    });

    res.render('admin/users', {
      title: 'Управление пользователями',
      users: users,
    });
  } catch (error) {
    console.error('Ошибка загрузки пользователей:', error);
    req.flash('error_msg', 'Ошибка загрузки пользователей');
    res.redirect('/admin');
  }
};

// Редактирование пользователя
exports.editUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      req.flash('error_msg', 'Пользователь не найден');
      return res.redirect('/admin/users');
    }

    res.render('admin/edit-user', {
      title: 'Редактирование пользователя',
      user: user,
    });
  } catch (error) {
    console.error('Ошибка загрузки формы:', error);
    req.flash('error_msg', 'Ошибка загрузки формы');
    res.redirect('/admin/users');
  }
};

// Обновление пользователя
exports.updateUser = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, role } = req.body;
    const userId = req.params.id;

    // Проверка email на уникальность
    const user = await User.findByPk(userId);
    if (email !== user.email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser && existingUser.id !== parseInt(userId)) {
        req.flash(
          'error_msg',
          'Этот email уже используется другим пользователем'
        );
        return res.redirect(`/admin/users/${userId}/edit`);
      }
    }

    await User.update(
      { firstName, lastName, email, phone, role },
      { where: { id: userId } }
    );

    req.flash('success_msg', 'Данные пользователя успешно обновлены');
    res.redirect('/admin/users');
  } catch (error) {
    console.error('Ошибка обновления пользователя:', error);
    req.flash('error_msg', 'Ошибка обновления пользователя');
    res.redirect(`/admin/users/${req.params.id}/edit`);
  }
};

// Удаление пользователя
exports.deleteUser = async (req, res) => {
  try {
    const userId = req.params.id;

    // Нельзя удалить самого себя
    if (parseInt(userId) === req.session.user.id) {
      req.flash('error_msg', 'Вы не можете удалить свой собственный аккаунт');
      return res.redirect('/admin/users');
    }

    await User.destroy({ where: { id: userId } });

    req.flash('success_msg', 'Пользователь успешно удален');
    res.redirect('/admin/users');
  } catch (error) {
    console.error('Ошибка удаления пользователя:', error);
    req.flash('error_msg', 'Ошибка удаления пользователя');
    res.redirect('/admin/users');
  }
};

// Управление мероприятиями
exports.getEvents = async (req, res) => {
  try {
    const events = await Event.findAll({
      order: [['date', 'ASC']],
    });

    res.render('admin/events', {
      title: 'Управление мероприятиями',
      events: events,
    });
  } catch (error) {
    console.error('Ошибка загрузки мероприятий:', error);
    req.flash('error_msg', 'Ошибка загрузки мероприятий');
    res.redirect('/admin');
  }
};

// Создание мероприятия
exports.createEvent = async (req, res) => {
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

    await Event.create({
      title,
      description,
      date,
      location,
      category,
      maxParticipants: parseInt(maxParticipants),
      organizer,
      contactEmail,
    });

    req.flash('success_msg', 'Мероприятие успешно создано');
    res.redirect('/admin/events');
  } catch (error) {
    console.error('Ошибка создания мероприятия:', error);
    req.flash('error_msg', 'Ошибка создания мероприятия');
    res.redirect('/admin/events/new');
  }
};

// Редактирование мероприятия
exports.editEvent = async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) {
      req.flash('error_msg', 'Мероприятие не найден');
      return res.redirect('/admin/events');
    }

    res.render('admin/edit-event', {
      title: 'Редактирование мероприятия',
      event: event,
    });
  } catch (error) {
    console.error('Ошибка загрузки формы:', error);
    req.flash('error_msg', 'Ошибка загрузки формы');
    res.redirect('/admin/events');
  }
};

// Обновление мероприятия
exports.updateEvent = async (req, res) => {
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

    await Event.update(
      {
        title,
        description,
        date,
        location,
        category,
        maxParticipants: parseInt(maxParticipants),
        currentParticipants: parseInt(currentParticipants),
        organizer,
        contactEmail,
        status,
      },
      { where: { id: req.params.id } }
    );

    req.flash('success_msg', 'Мероприятие успешно обновлено');
    res.redirect('/admin/events');
  } catch (error) {
    console.error('Ошибка обновления мероприятия:', error);
    req.flash('error_msg', 'Ошибка обновления мероприятия');
    res.redirect(`/admin/events/${req.params.id}/edit`);
  }
};

// Удаление мероприятия
exports.deleteEvent = async (req, res) => {
  try {
    await Event.destroy({ where: { id: req.params.id } });

    req.flash('success_msg', 'Мероприятие успешно удалено');
    res.redirect('/admin/events');
  } catch (error) {
    console.error('Ошибка удаления мероприятия:', error);
    req.flash('error_msg', 'Ошибка удаления мероприятия');
    res.redirect('/admin/events');
  }
};

// Заявки на поиск компании
exports.getCompanyRequests = async (req, res) => {
  try {
    const requests = await CompanyRequest.findAll({
      include: [
        { model: User, attributes: ['firstName', 'lastName', 'email'] },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.render('admin/company-requests', {
      title: 'Заявки на поиск компании',
      requests: requests,
    });
  } catch (error) {
    console.error('Ошибка загрузки заявок:', error);
    req.flash('error_msg', 'Ошибка загрузки заявок');
    res.redirect('/admin');
  }
};

// Обновление статуса заявки
exports.updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body;
    await CompanyRequest.update({ status }, { where: { id: req.params.id } });

    req.flash('success_msg', 'Статус заявки обновлен');
    res.redirect('/admin/company-requests');
  } catch (error) {
    console.error('Ошибка обновления статуса:', error);
    req.flash('error_msg', 'Ошибка обновления статуса');
    res.redirect('/admin/company-requests');
  }
};
