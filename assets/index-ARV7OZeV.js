const root = document.getElementById('root');

const initialTasks = [
  { id: 'entrance', title: 'Входная зона и ресепшен', zone: '1 этаж', time: '09:00', done: true },
  { id: 'kitchen', title: 'Кухня и кофейная станция', zone: 'Общее', time: '11:00', done: false },
  { id: 'meeting', title: 'Переговорные комнаты', zone: '2 этаж', time: '14:00', done: false },
  { id: 'washrooms', title: 'Санузлы и расходники', zone: 'Все этажи', time: '16:30', done: false }
];

const week = [
  ['Пн', 'Полы, стеклянные двери', 'Быстрый старт недели'],
  ['Вт', 'Рабочие места, пыль', 'Тихая уборка без отвлечений'],
  ['Ср', 'Кухня, техника, холодильник', 'Проверить расходники'],
  ['Чт', 'Санузлы, зеркала, диспенсеры', 'Контроль качества'],
  ['Пт', 'Генеральная зона входа', 'Финальный обход'],
  ['Сб', 'Глубокая уборка', 'По необходимости'],
  ['Вс', 'Резервный день', 'Только заявки']
];

const rooms = [
  ['Входная зона', 'Сегодня в работе', 78],
  ['Кухня', 'Нужна проверка после обеда', 52],
  ['Переговорные', 'Плановый обход', 64],
  ['Санузлы', 'Критичная зона контроля', 86]
];

const state = {
  tasks: JSON.parse(localStorage.getItem('baza-cleaning-tasks') || 'null') || initialTasks
};

function save() {
  localStorage.setItem('baza-cleaning-tasks', JSON.stringify(state.tasks));
}

function todayName() {
  return new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());
}

function completion() {
  if (!state.tasks.length) return 0;
  return Math.round((state.tasks.filter(task => task.done).length / state.tasks.length) * 100);
}

function renderTask(task) {
  return `
    <article class="task-card ${task.done ? 'done' : ''}" data-task-id="${task.id}">
      <button class="check" aria-label="Отметить задачу">✓</button>
      <div>
        <p class="task-title">${task.title}</p>
        <p class="task-meta">${task.time} · ${task.zone}</p>
      </div>
      <span class="tag">${task.done ? 'Готово' : 'В работе'}</span>
    </article>
  `;
}

function render() {
  const doneCount = state.tasks.filter(task => task.done).length;
  const progress = completion();
  const activeDay = (new Date().getDay() + 6) % 7;

  root.innerHTML = `
    <main class="app-shell">
      <header class="topbar">
        <div class="brand">
          <div class="logo">BZ</div>
          <div>
            <p class="kicker">BAZA Cleaning</p>
            <h1>График уборки</h1>
          </div>
        </div>
        <div class="status-pill"><span class="status-dot"></span> Сайт опубликован через GitHub Pages</div>
      </header>

      <section class="hero">
        <div class="hero-main">
          <div class="hero-content">
            <p class="eyebrow">${todayName()}</p>
            <h1>Чистый график для команды, объектов и ежедневного контроля</h1>
            <p>Планируйте уборку по зонам, отмечайте выполненные задачи и держите качество под контролем без таблиц и хаоса в переписках.</p>
            <div class="hero-actions">
              <button class="btn" id="complete-next">Закрыть следующую задачу</button>
              <button class="btn secondary" id="reset-day">Сбросить день</button>
            </div>
          </div>
          <div class="metrics">
            <div class="metric-card"><p class="metric-value">${progress}%</p><p class="metric-label">готовность дня</p></div>
            <div class="metric-card"><p class="metric-value">${doneCount}/${state.tasks.length}</p><p class="metric-label">задач закрыто</p></div>
            <div class="metric-card"><p class="metric-value">4</p><p class="metric-label">зоны контроля</p></div>
            <div class="metric-card"><p class="metric-value">7</p><p class="metric-label">дней в плане</p></div>
          </div>
        </div>

        <aside class="panel">
          <h2>Сегодня</h2>
          <div class="today-list">${state.tasks.map(renderTask).join('')}</div>
        </aside>
      </section>

      <section class="grid">
        <div class="panel span-8">
          <h2>Недельный план</h2>
          <div class="week-grid">
            ${week.map((day, index) => `
              <article class="day-card ${index === activeDay ? 'active' : ''}">
                <p class="day-name">${day[0]}</p>
                <p class="day-task">${day[1]}</p>
                <p class="day-note">${day[2]}</p>
              </article>
            `).join('')}
          </div>
        </div>

        <aside class="panel span-4">
          <h2>Зоны</h2>
          <div class="room-list">
            ${rooms.map(room => `
              <div class="room">
                <div><strong>${room[0]}</strong><p>${room[1]}</p></div>
                <div class="progress" aria-label="Готовность ${room[2]}%"><span style="width: ${room[2]}%"></span></div>
              </div>
            `).join('')}
          </div>
        </aside>

        <section class="panel span-12">
          <h2>Добавить задачу</h2>
          <form class="form" id="task-form">
            <input class="input" name="title" placeholder="Что нужно убрать" required />
            <select class="select" name="zone">
              <option>1 этаж</option>
              <option>2 этаж</option>
              <option>Общее</option>
              <option>Все этажи</option>
            </select>
            <input class="input" name="time" type="time" value="12:00" />
            <button class="btn" type="submit">Добавить в график</button>
          </form>
        </section>
      </section>

      <footer class="footer">EVGENIIUNRU/baza-cleaning · статический сайт для GitHub Pages</footer>
    </main>
  `;

  bindEvents();
}

function bindEvents() {
  document.querySelectorAll('.task-card .check').forEach(button => {
    button.addEventListener('click', event => {
      const card = event.currentTarget.closest('.task-card');
      const task = state.tasks.find(item => item.id === card.dataset.taskId);
      task.done = !task.done;
      save();
      render();
    });
  });

  document.getElementById('complete-next').addEventListener('click', () => {
    const task = state.tasks.find(item => !item.done);
    if (task) task.done = true;
    save();
    render();
  });

  document.getElementById('reset-day').addEventListener('click', () => {
    state.tasks = state.tasks.map(task => ({ ...task, done: false }));
    save();
    render();
  });

  document.getElementById('task-form').addEventListener('submit', event => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    state.tasks.push({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title: form.get('title').toString().trim(),
      zone: form.get('zone').toString(),
      time: form.get('time').toString() || '12:00',
      done: false
    });
    save();
    render();
  });
}

render();
