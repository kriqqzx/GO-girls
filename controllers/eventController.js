const Event = require('../models/Event');

// Каталог мероприятий
exports.getEvents = async (req, res) => {
  try {
    const { category, search } = req.query;
    let whereCondition = {};

    // Фильтрация по категории
    if (category && category !== 'all') {
      whereCondition.category = category;
    }

    // Поиск по названию
    if (search) {
      whereCondition.title = {
        [Op.like]: `%${search}%`,
      };
    }

    const events = await Event.findAll({
      where: whereCondition,
      order: [['date', 'ASC']],
    });

    // Получаем уникальные категории для фильтра
    const categories = await Event.findAll({
      attributes: [
        [sequelize.fn('DISTINCT', sequelize.col('category')), 'category'],
      ],
      order: [['category', 'ASC']],
    });

    res.render('events/catalog', {
      title: 'Каталог мероприятий',
      events: events,
      categories: categories,
      currentCategory: category || 'all',
      search: search || '',
    });
  } catch (error) {
    console.error('Ошибка загрузки мероприятий:', error);
    req.flash('error_msg', 'Ошибка загрузки мероприятий');
    res.redirect('/');
  }
};

// Детальная страница мероприятия
exports.getEventDetail = async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id);
    if (!event) {
      req.flash('error_msg', 'Мероприятие не найдено');
      return res.redirect('/events');
    }

    // Проверяем, сохранено ли мероприятие у пользователя
    let isSaved = false;
    if (req.session.user && req.session.user.savedEvents) {
      isSaved = req.session.user.savedEvents.includes(event.id);
    }

    res.render('events/event-detail', {
      title: event.title,
      event: event,
      isSaved: isSaved,
    });
  } catch (error) {
    console.error('Ошибка загрузки мероприятия:', error);
    req.flash('error_msg', 'Ошибка загрузки мероприятия');
    res.redirect('/events');
  }
};

// Подача заявки на мероприятие
exports.applyForEvent = async (req, res) => {
  try {
    const eventId = req.params.id;
    const userId = req.session.user.id;

    const event = await Event.findByPk(eventId);
    if (!event) {
      req.flash('error_msg', 'Мероприятие не найдено');
      return res.redirect('/events');
    }

    // Проверяем, есть ли еще места
    if (event.currentParticipants >= event.maxParticipants) {
      req.flash('error_msg', 'На это мероприятие уже нет свободных мест');
      return res.redirect(`/events/${eventId}`);
    }

    // Здесь должна быть логика подачи заявки
    // В реальном приложении нужно создать отдельную таблицу для заявок

    req.flash('success_msg', 'Заявка на мероприятие успешно подана');
    res.redirect(`/events/${eventId}`);
  } catch (error) {
    console.error('Ошибка подачи заявки:', error);
    req.flash('error_msg', 'Ошибка подачи заявки');
    res.redirect('/events');
  }
};
