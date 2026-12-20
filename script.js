// Лабораторная работа № 8. Общий JavaScript для всех страниц сайта.
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  // Часы в подвале: обновление каждую секунду.
  const clock = document.querySelector('#site-clock');
  const updateClock = () => {
    if (!clock) return;
    clock.textContent = new Date().toLocaleTimeString('ru-RU');
  };
  updateClock();
  if (clock) window.setInterval(updateClock, 1000);

  // Переключение темы с сохранением выбора в localStorage.
  const themeButton = document.querySelector('#theme-toggle');
  const savedTheme = localStorage.getItem('site-theme');
  if (savedTheme === 'dark') document.body.classList.add('dark-theme');
  const updateThemeButton = () => {
    if (themeButton) themeButton.textContent = document.body.classList.contains('dark-theme') ? '☀️ Светлая тема' : '🌙 Тёмная тема';
  };
  updateThemeButton();
  themeButton?.addEventListener('click', () => {
    document.body.classList.toggle('dark-theme');
    localStorage.setItem('site-theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
    updateThemeButton();
  });

  // Появление блоков при прокрутке страницы (Intersection Observer).
  const revealItems = document.querySelectorAll('main section, main article, main aside');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => {
      item.classList.add('reveal-on-scroll');
      observer.observe(item);
    });
  }

  // Главная: приветствие.
  document.querySelector('#greet-button')?.addEventListener('click', () => {
    alert('Добро пожаловать на мой сайт! Рада видеть вас здесь.');
  });

  // Обо мне: показать/скрыть биографические подробности.
  const detailsButton = document.querySelector('#details-button');
  const detailsBlock = document.querySelector('#bio-details');
  detailsButton?.addEventListener('click', () => {
    const hidden = detailsBlock.classList.toggle('is-hidden');
    detailsButton.textContent = hidden ? 'Показать подробности' : 'Скрыть подробности';
    detailsButton.setAttribute('aria-expanded', String(!hidden));
  });

  // Друзья: динамическое добавление карточки через createElement/append.
  const addFriendButton = document.querySelector('#add-friend-button');
  addFriendButton?.addEventListener('click', () => {
    const input = document.querySelector('#new-friend-name');
    const list = document.querySelector('.friends');
    const message = document.querySelector('#friend-message');
    const name = input.value.trim();
    if (!name) { message.textContent = 'Введите имя друга.'; return; }
    const card = document.createElement('article');
    card.className = 'friends-card';
    const title = document.createElement('h3');
    title.textContent = name;
    const description = document.createElement('p');
    description.textContent = 'Новый друг добавлен в список.';
    card.append(title, description);
    list.append(card);
    input.value = '';
    message.textContent = `Друг «${name}» добавлен.`;
  });

  // Увлечения: переключение основного изображения по миниатюре и кнопкам.
  const mainImage = document.querySelector('#main-gallery-image');
  const thumbs = Array.from(document.querySelectorAll('.thumb-button'));
  const counter = document.querySelector('#gallery-counter');
  let galleryIndex = 0;
  const showGalleryImage = index => {
    if (!mainImage || !thumbs.length) return;
    galleryIndex = (index + thumbs.length) % thumbs.length;
    const selected = thumbs[galleryIndex];
    mainImage.src = selected.dataset.image;
    mainImage.alt = selected.dataset.alt || 'Изображение галереи';
    thumbs.forEach((button, i) => button.classList.toggle('active', i === galleryIndex));
    if (counter) counter.textContent = `${galleryIndex + 1} / ${thumbs.length}`;
  };
  thumbs.forEach((button, index) => button.addEventListener('click', () => showGalleryImage(index)));
  document.querySelector('#gallery-prev')?.addEventListener('click', () => showGalleryImage(galleryIndex - 1));
  document.querySelector('#gallery-next')?.addEventListener('click', () => showGalleryImage(galleryIndex + 1));
  if (thumbs.length) showGalleryImage(0);

  // Интерактивная карта: установка и перемещение маркера кликом без внешних API.
  const clickMap = document.querySelector('#click-map');
  clickMap?.addEventListener('click', event => {
    const rect = clickMap.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
    let marker = clickMap.querySelector('.map-marker');
    if (!marker) { marker = document.createElement('span'); marker.className = 'map-marker'; marker.setAttribute('aria-label', 'Метка на карте'); clickMap.append(marker); }
    marker.style.left = `${x}%`; marker.style.top = `${y}%`;
    const output = document.querySelector('#map-coordinates');
    output.textContent = `Координаты метки: X = ${x.toFixed(1)}%, Y = ${y.toFixed(1)}%.`;
  });

  // Увлечения: To-Do с сохранением массива задач в localStorage.
  const todoInput = document.querySelector('#todo-input');
  const todoList = document.querySelector('#todo-list');
  const todoEmpty = document.querySelector('#todo-empty');
  let tasks = JSON.parse(localStorage.getItem('site-tasks') || '[]');
  const saveTasks = () => localStorage.setItem('site-tasks', JSON.stringify(tasks));
  const renderTasks = () => {
    if (!todoList) return;
    todoList.replaceChildren();
    tasks.forEach((task, index) => {
      const li = document.createElement('li');
      if (task.done) li.classList.add('done');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox'; checkbox.checked = task.done;
      checkbox.setAttribute('aria-label', 'Отметить выполнение задачи');
      checkbox.addEventListener('change', () => { tasks[index].done = checkbox.checked; saveTasks(); renderTasks(); });
      const text = document.createElement('span'); text.textContent = task.text;
      const remove = document.createElement('button'); remove.type = 'button'; remove.textContent = 'Удалить';
      remove.addEventListener('click', () => { tasks.splice(index, 1); saveTasks(); renderTasks(); });
      li.append(checkbox, text, remove); todoList.append(li);
    });
    if (todoEmpty) todoEmpty.hidden = tasks.length > 0;
  };
  document.querySelector('#todo-add')?.addEventListener('click', () => {
    const value = todoInput.value.trim();
    if (!value) { todoInput.focus(); return; }
    tasks.push({ text: value, done: false }); saveTasks(); todoInput.value = ''; renderTasks();
  });
  todoInput?.addEventListener('keydown', event => { if (event.key === 'Enter') document.querySelector('#todo-add').click(); });
  renderTasks();

  // Группа: показать/скрыть расписание и поиск по фамилии в карточках.
  const scheduleButton = document.querySelector('#schedule-toggle');
  const scheduleContent = document.querySelector('#schedule-content');
  scheduleButton?.addEventListener('click', () => {
    const hidden = scheduleContent.classList.toggle('is-hidden');
    scheduleButton.textContent = hidden ? 'Показать расписание' : 'Скрыть расписание';
    scheduleButton.setAttribute('aria-expanded', String(!hidden));
  });
  document.querySelector('#student-search')?.addEventListener('input', event => {
    const query = event.target.value.trim().toLocaleLowerCase('ru');
    document.querySelectorAll('.group-layout .card').forEach(card => {
      card.hidden = !card.textContent.toLocaleLowerCase('ru').includes(query);
    });
  });

  // Форма обратной связи: клиентская проверка имени, email, темы и сообщения.
  const feedbackForm = document.querySelector('#feedback-form');
  feedbackForm?.addEventListener('submit', event => {
    event.preventDefault();
    const fields = [
      { id: 'fb-name', error: 'fb-name-error', valid: value => value.trim().length >= 2, message: 'Введите имя (не менее 2 символов).' },
      { id: 'fb-email', error: 'fb-email-error', valid: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()), message: 'Введите корректный email.' },
      { id: 'fb-topic', error: 'fb-topic-error', valid: value => value.trim().length > 0, message: 'Укажите тему сообщения.' },
      { id: 'fb-message', error: 'fb-message-error', valid: value => value.trim().length >= 10, message: 'Сообщение должно содержать минимум 10 символов.' }
    ];
    let valid = true;
    fields.forEach(field => {
      const input = document.getElementById(field.id);
      const error = document.getElementById(field.error);
      const ok = field.valid(input.value);
      error.textContent = ok ? '' : field.message;
      input.classList.toggle('invalid-field', !ok);
      if (!ok) valid = false;
    });
    const consent = document.querySelector('#fb-consent');
    if (!consent.checked) { valid = false; alert('Необходимо согласиться на обработку данных.'); }
    const success = document.querySelector('#form-success');
    success.textContent = valid ? 'Проверка пройдена. Форма готова к отправке (сервер не подключён).' : '';
  });

  // СПС: переключение архитектурных уровней, связи и сохранение режима.
  const architectureButtons = document.querySelectorAll('.architecture-tab');
  const architectureView = document.querySelector('#architecture-view');
  const architectureDescription = document.querySelector('#architecture-description');
  const architectureData = {
    context: { description: 'Контекстный уровень показывает внешние источники и пользователей платформы.', nodes: [['Источники данных', 'SQM · TTM · NRI'], ['Платформа Big Data', 'Сбор, хранение и обработка'], ['Пользователи аналитики', 'Отчёты и мониторинг']] },
    containers: { description: 'Уровень контейнеров показывает крупные части решения и обмен данными между ними.', nodes: [['Интеграционный слой', 'Приём данных из SQM, TTM и NRI'], ['Data Lake', 'Хранение исходных и обработанных данных'], ['Слой аналитики', 'Расчёт показателей и отчёты']] },
    components: { description: 'Компонентный уровень раскрывает внутренние модули обработки и контроля качества.', nodes: [['Коннекторы', 'SQM Connector · TTM Connector · NRI Adapter'], ['Обработка', 'Очистка · Нормализация · Агрегация'], ['Аналитика', 'Метрики · Пороговые значения · Визуализация']] }
  };
  const setArchitectureLevel = level => {
    if (!architectureData[level] || !architectureView) return;
    const data = architectureData[level];
    architectureView.dataset.level = level;
    architectureView.replaceChildren();
    data.nodes.forEach((node, index) => {
      const card = document.createElement('article'); card.className = 'architecture-node';
      const title = document.createElement('strong'); title.textContent = node[0];
      const detail = document.createElement('span'); detail.textContent = node[1];
      card.append(title, detail); architectureView.append(card);
      if (index < data.nodes.length - 1) { const arrow = document.createElement('div'); arrow.className = 'architecture-connector'; arrow.textContent = '↓'; architectureView.append(arrow); }
    });
    if (architectureDescription) architectureDescription.textContent = data.description;
    architectureButtons.forEach(button => button.classList.toggle('active', button.dataset.level === level));
    localStorage.setItem('sps-architecture-level', level);
  };
  architectureButtons.forEach(button => button.addEventListener('click', () => setArchitectureLevel(button.dataset.level)));
  if (architectureView) setArchitectureLevel(localStorage.getItem('sps-architecture-level') || 'context');

  // СПС: фильтрация реестра по названию, типу или технологии.
  document.querySelector('#component-filter')?.addEventListener('input', event => {
    const query = event.target.value.trim().toLocaleLowerCase('ru');
    document.querySelectorAll('#component-table tbody tr').forEach(row => {
      row.hidden = !row.textContent.toLocaleLowerCase('ru').includes(query);
    });
  });

  // СПС: проверка конфигурационных значений и сохранение в localStorage.
  document.querySelector('#config-form')?.addEventListener('submit', event => {
    event.preventDefault();
    const name = document.querySelector('#parameter-name');
    const threshold = document.querySelector('#threshold-value');
    const nameError = document.querySelector('#parameter-name-error');
    const thresholdError = document.querySelector('#threshold-error');
    const nameOk = name.value.trim().length >= 2;
    const number = Number(threshold.value);
    const thresholdOk = threshold.value !== '' && Number.isFinite(number) && number >= 0 && number <= 100;
    nameError.textContent = nameOk ? '' : 'Введите название параметра (не менее 2 символов).';
    thresholdError.textContent = thresholdOk ? '' : 'Введите число от 0 до 100.';
    const result = document.querySelector('#config-result');
    if (nameOk && thresholdOk) {
      const config = { name: name.value.trim(), threshold: number };
      localStorage.setItem('sps-parameter-config', JSON.stringify(config));
      result.textContent = `Сохранено: ${config.name}, порог ${config.threshold}%.`;
    } else result.textContent = '';
  });
});
