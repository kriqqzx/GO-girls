// Основные функции для системы Go Girls

document.addEventListener('DOMContentLoaded', function () {
  // Уведомления автоматически исчезают через 5 секунд
  setTimeout(() => {
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach((alert) => {
      alert.style.transition = 'opacity 0.5s ease';
      alert.style.opacity = '0';
      setTimeout(() => {
        if (alert.parentNode) {
          alert.parentNode.removeChild(alert);
        }
      }, 500);
    });
  }, 5000);

  // Подтверждение удаления
  const deleteButtons = document.querySelectorAll(
    'form[action*="delete"], button[onclick*="confirm"]'
  );
  deleteButtons.forEach((button) => {
    button.addEventListener('click', function (e) {
      if (!confirm('Вы уверены, что хотите выполнить это действие?')) {
        e.preventDefault();
        e.stopPropagation();
      }
    });
  });

  // Фильтрация мероприятий при изменении категории
  const categoryFilter = document.querySelector('#categoryFilter');
  if (categoryFilter) {
    categoryFilter.addEventListener('change', function () {
      this.form.submit();
    });
  }

  // Превью загружаемого изображения
  const photoInput = document.querySelector(
    'input[type="file"][accept="image/*"]'
  );
  if (photoInput) {
    photoInput.addEventListener('change', function (e) {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
          const preview = document.querySelector('.upload-preview');
          if (preview) {
            if (preview.tagName === 'IMG') {
              preview.src = e.target.result;
            } else {
              const img = document.createElement('img');
              img.src = e.target.result;
              img.className = 'upload-preview';
              preview.parentNode.replaceChild(img, preview);
            }
          }
        };
        reader.readAsDataURL(file);
      }
    });
  }

  // Открытие/закрытие dropdown меню
  document.querySelectorAll('.dropdown-toggle').forEach((button) => {
    button.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      const dropdownMenu = this.nextElementSibling;

      // Закрыть все остальные dropdown
      document.querySelectorAll('.dropdown-menu.show').forEach((menu) => {
        if (menu !== dropdownMenu) {
          menu.classList.remove('show');
        }
      });

      // Переключить текущий dropdown
      dropdownMenu.classList.toggle('show');
    });
  });

  // Закрыть dropdown при клике вне
  document.addEventListener('click', function (e) {
    if (!e.target.matches('.dropdown-toggle')) {
      document.querySelectorAll('.dropdown-menu.show').forEach((menu) => {
        menu.classList.remove('show');
      });
    }
  });

  // Подсветка активной ссылки в навигации
  const currentPath = window.location.pathname;
  document.querySelectorAll('.nav-link').forEach((link) => {
    if (link.getAttribute('href') === currentPath) {
      link.classList.add('active');
    }
  });

  // Анимация карточек при наведении
  const cards = document.querySelectorAll('.card, .event-card');
  cards.forEach((card) => {
    card.addEventListener('mouseenter', function () {
      this.style.transform = 'translateY(-5px)';
    });

    card.addEventListener('mouseleave', function () {
      this.style.transform = 'translateY(0)';
    });
  });

  // Валидация форм
  const forms = document.querySelectorAll('form');
  forms.forEach((form) => {
    form.addEventListener('submit', function (e) {
      const requiredFields = this.querySelectorAll('[required]');
      let isValid = true;

      requiredFields.forEach((field) => {
        if (!field.value.trim()) {
          isValid = false;
          field.style.borderColor = '#ff4757';

          // Создаем сообщение об ошибке
          let errorMsg = field.nextElementSibling;
          if (!errorMsg || !errorMsg.classList.contains('error-msg')) {
            errorMsg = document.createElement('div');
            errorMsg.className = 'error-msg';
            errorMsg.style.color = '#ff4757';
            errorMsg.style.fontSize = '0.875rem';
            errorMsg.style.marginTop = '0.25rem';
            errorMsg.innerHTML = 'Это поле обязательно для заполнения';
            field.parentNode.appendChild(errorMsg);
          }
        } else {
          field.style.borderColor = '';
          const errorMsg = field.nextElementSibling;
          if (errorMsg && errorMsg.classList.contains('error-msg')) {
            errorMsg.remove();
          }
        }
      });

      if (!isValid) {
        e.preventDefault();
      }
    });
  });

  // Подсчет символов в текстовых полях
  const textAreas = document.querySelectorAll('textarea[maxlength]');
  textAreas.forEach((textarea) => {
    const maxLength = textarea.getAttribute('maxlength');
    const counter = document.createElement('div');
    counter.className = 'char-counter';
    counter.style.textAlign = 'right';
    counter.style.fontSize = '0.875rem';
    counter.style.color = '#666';
    counter.style.marginTop = '0.25rem';
    counter.textContent = `0/${maxLength}`;

    textarea.parentNode.appendChild(counter);

    textarea.addEventListener('input', function () {
      const currentLength = this.value.length;
      counter.textContent = `${currentLength}/${maxLength}`;

      if (currentLength > maxLength * 0.9) {
        counter.style.color = '#ff4757';
      } else {
        counter.style.color = '#666';
      }
    });
  });

  // Плавная прокрутка к якорям
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        window.scrollTo({
          top: targetElement.offsetTop - 80,
          behavior: 'smooth',
        });
      }
    });
  });
});

// Функция для отображения/скрытия пароля
function togglePasswordVisibility(inputId) {
  const input = document.getElementById(inputId);
  const toggleBtn = input.nextElementSibling;

  if (input.type === 'password') {
    input.type = 'text';
    toggleBtn.innerHTML = '<i class="fas fa-eye-slash"></i>';
  } else {
    input.type = 'password';
    toggleBtn.innerHTML = '<i class="fas fa-eye"></i>';
  }
}

// Функция для копирования текста
function copyToClipboard(text) {
  navigator.clipboard
    .writeText(text)
    .then(() => {
      alert('Скопировано в буфер обмена!');
    })
    .catch((err) => {
      console.error('Ошибка копирования: ', err);
    });
}
