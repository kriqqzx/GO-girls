const User = require('../models/User');
const Event = require('../models/Event');
const path = require('path');
const fs = require('fs');

// Профиль пользователя
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.session.user.id);

    // Получаем сохраненные мероприятия
    let savedEventsDetails = [];
    if (user.savedEvents && user.savedEvents.length > 0) {
      savedEventsDetails = await Event.findAll({
        where: { id: user.savedEvents },
      });
    }

    res.render('user/profile', {
      title: 'Мой профиль',
      user: user,
      savedEvents: savedEventsDetails,
    });
  } catch (error) {
    console.error('Ошибка загрузки профиля:', error);
    req.flash('error_msg', 'Ошибка загрузки профиля');
    res.redirect('/');
  }
};

// Редактирование профиля
exports.editProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.session.user.id);
    res.render('user/edit-profile', {
      title: 'Редактирование профиля',
      user: user,
    });
  } catch (error) {
    console.error('Ошибка загрузки формы:', error);
    req.flash('error_msg', 'Ошибка загрузки формы');
    res.redirect('/user/profile');
  }
};

// Обновление профиля
exports.updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, email, phone } = req.body;
    const userId = req.session.user.id;

    // Проверка email на уникальность
    if (email !== req.session.user.email) {
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser && existingUser.id !== userId) {
        req.flash(
          'error_msg',
          'Этот email уже используется другим пользователем'
        );
        return res.redirect('/user/edit-profile');
      }
    }

    // Обработка загрузки фото
    let photoPath = req.session.user.photo;
    if (req.files && req.files.photo) {
      const photo = req.files.photo;
      const uploadDir = path.join(__dirname, '../public/uploads');

      // Создаем директорию, если её нет
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      // Удаляем старое фото, если оно есть
      if (photoPath) {
        const oldPhotoPath = path.join(__dirname, '../public', photoPath);
        if (fs.existsSync(oldPhotoPath)) {
          fs.unlinkSync(oldPhotoPath);
        }
      }

      // Генерируем новое имя файла
      const fileName = `user_${userId}_${Date.now()}${path.extname(
        photo.name
      )}`;
      const filePath = path.join(uploadDir, fileName);

      // Сохраняем файл
      await photo.mv(filePath);
      photoPath = `/uploads/${fileName}`;
    }

    // Обновляем пользователя
    await User.update(
      { firstName, lastName, email, phone, photo: photoPath },
      { where: { id: userId } }
    );

    // Обновляем данные в сессии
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
    console.error('Ошибка обновления профиля:', error);
    req.flash('error_msg', 'Ошибка обновления профиля');
    res.redirect('/user/edit-profile');
  }
};

// Добавление мероприятия в сохраненные
exports.saveEvent = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const eventId = parseInt(req.params.id);

    const user = await User.findByPk(userId);
    let savedEvents = user.savedEvents || [];

    // Проверяем, есть ли уже это мероприятие в сохраненных
    if (!savedEvents.includes(eventId)) {
      savedEvents.push(eventId);
      await User.update(
        { savedEvents: savedEvents },
        { where: { id: userId } }
      );

      // Обновляем данные в сессии
      req.session.user.savedEvents = savedEvents;

      req.flash('success_msg', 'Мероприятие добавлено в сохраненные');
    } else {
      req.flash('info_msg', 'Мероприятие уже в сохраненных');
    }

    res.redirect(`/events/${eventId}`);
  } catch (error) {
    console.error('Ошибка сохранения мероприятия:', error);
    req.flash('error_msg', 'Ошибка сохранения мероприятия');
    res.redirect('/events');
  }
};

// Удаление мероприятия из сохраненных
exports.removeSavedEvent = async (req, res) => {
  try {
    const userId = req.session.user.id;
    const eventId = parseInt(req.params.id);

    const user = await User.findByPk(userId);
    let savedEvents = user.savedEvents || [];

    // Удаляем мероприятие из массива
    savedEvents = savedEvents.filter((id) => id !== eventId);

    await User.update({ savedEvents: savedEvents }, { where: { id: userId } });

    // Обновляем данные в сессии
    req.session.user.savedEvents = savedEvents;

    req.flash('success_msg', 'Мероприятие удалено из сохраненных');
    res.redirect('/user/profile');
  } catch (error) {
    console.error('Ошибка удаления мероприятия:', error);
    req.flash('error_msg', 'Ошибка удаления мероприятия');
    res.redirect('/user/profile');
  }
};
