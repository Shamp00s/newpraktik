<template>
  <div class="about-page">
    <main class="container">

      <section class="about-hero-card">
        <div class="about-hero-inner">
          <div class="about-badge">О проекте</div>
          <h1 class="about-title">Skill<span class="accent">Swap</span></h1>
          <p class="about-tagline">Платформа для обмена навыками и знаниями между людьми</p>
        </div>
      </section>

      <div class="about-grid">

        <!-- Цель проекта -->
        <section class="about-card">
          <div class="card-icon">🎯</div>
          <h2>Цель проекта</h2>
          <p>Создать удобное веб-приложение, где каждый может найти эксперта в нужной области или предложить свои знания другим участникам сообщества.</p>
        </section>

        <!-- Стек технологий -->
        <section class="about-card">
          <div class="card-icon">⚙️</div>
          <h2>Технологии</h2>
          <div class="tech-list">
            <span class="tech-item" v-for="t in techs" :key="t.name">
              <span class="tech-icon">{{ t.icon }}</span>
              {{ t.name }}
            </span>
          </div>
        </section>

        <!-- Функционал -->
        <section class="about-card about-card--wide">
          <div class="card-icon">✅</div>
          <h2>Реализованный функционал</h2>
          <div class="features-grid">
            <div class="feature-item" v-for="f in features" :key="f">
              <span class="feature-check">✓</span>
              <span>{{ f }}</span>
            </div>
          </div>
        </section>

        <!-- Структура проекта -->
        <section class="about-card">
          <div class="card-icon">📁</div>
          <h2>Структура проекта</h2>
          <div class="folder-list">
            <div class="folder-item" v-for="f in folders" :key="f.name">
              <code class="folder-name">{{ f.name }}</code>
              <span class="folder-desc">{{ f.desc }}</span>
            </div>
          </div>
        </section>

        <!-- Автор -->
        <section class="about-card">
          <div class="card-icon">👨‍💻</div>
          <h2>Об авторе</h2>
          <p>Курсовая работа выполнена в рамках профессионального модуля ПМ4 «Разработка браузерных приложений» по специальности 06130100 Программное обеспечение.</p>
          <div class="author-info">
            <div class="author-row">
              <span class="author-label">Учебное заведение</span>
              <span>Колледж Хекслет, г. Алматы</span>
            </div>
            <div class="author-row">
              <span class="author-label">Дисциплина</span>
              <span>ПМ4 «Разработка браузерных приложений»</span>
            </div>
          </div>
        </section>

      </div>

      <div class="about-actions">
        <router-link to="/" class="btn-primary-link">← На главную</router-link>
      </div>

    </main>
  </div>
</template>

<script setup>
const techs = [
  { icon: '💚', name: 'Vue 3 + Composition API' },
  { icon: '⚡', name: 'Vite' },
  { icon: '🔀', name: 'Vue Router' },
  { icon: '🔥', name: 'Firebase Auth' },
  { icon: '🗄️', name: 'Firebase Firestore' },
  { icon: '📦', name: 'Firebase Storage' },
];

const features = [
  'Регистрация и вход через Firebase Auth',
  'Публикация навыков с тегами и категориями',
  'Фильтрация по категориям и тегам',
  'Поиск навыков по названию',
  'Профили пользователей',
  'Система XP и уровней',
  'Встроенный чат в реальном времени',
  'Светлая и тёмная тема',
  'Адаптивный дизайн (мобильные / планшеты / ПК)',
  'Роль администратора с модерацией',
];

const folders = [
  { name: 'src/views/',       desc: 'Страницы приложения' },
  { name: 'src/components/',  desc: 'Переиспользуемые компоненты' },
  { name: 'src/composables/', desc: 'Логика (useLoader, useItems)' },
  { name: 'src/services/',    desc: 'Сервисы (storage.js, firebase.js)' },
  { name: 'src/router/',      desc: 'Маршрутизация Vue Router' },
  { name: 'src/css/',         desc: 'Глобальные стили и темы' },
];
</script>

<style scoped>
@import "/src/css/globals.css";

.about-page { min-height: 100vh; padding-bottom: 60px; }

.container { padding-top: 32px; }

/* Hero */
.about-hero-card {
  border-radius: 20px;
  padding: 48px 32px;
  margin-bottom: 24px;
  text-align: center;
  background: var(--bg-card);
  border: 1.5px solid var(--border-color);
  box-shadow: var(--card-shadow);
}

.about-badge {
  display: inline-block;
  padding: 5px 14px;
  border-radius: 100px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  margin-bottom: 16px;
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
}

.about-title {
  font-size: clamp(2.2rem, 5vw, 3.5rem);
  font-weight: 800;
  letter-spacing: -1.5px;
  margin: 0 0 12px;
  text-transform: none !important;
  color: var(--text-main);
}

.accent {
  background: linear-gradient(135deg, #6366f1, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.about-tagline {
  font-size: 1rem;
  color: var(--text-secondary);
  max-width: 440px;
  margin: 0 auto;
  line-height: 1.6;
}

/* Сетка карточек */
.about-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.about-card--wide { grid-column: 1 / -1; }

@media (max-width: 700px) {
  .about-grid { grid-template-columns: 1fr; }
  .about-card--wide { grid-column: auto; }
}

/* Карточка */
.about-card {
  background: var(--bg-card);
  border: 1.5px solid var(--border-color);
  border-radius: 16px;
  padding: 24px;
  box-shadow: var(--card-shadow);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.card-icon { font-size: 1.5rem; }

.about-card h2 {
  font-size: 1rem;
  font-weight: 700;
  margin: 0;
  color: var(--text-main);
  text-transform: none !important;
  letter-spacing: 0 !important;
}

.about-card p {
  font-size: 0.9rem;
  line-height: 1.6;
  margin: 0;
  color: var(--text-secondary);
}

/* Технологии */
.tech-list { display: flex; flex-wrap: wrap; gap: 8px; }

.tech-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 100px;
  font-size: 0.82rem;
  font-weight: 500;
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  background: var(--bg-card-hover);
}
.tech-icon { font-size: 0.9rem; }

/* Функционал */
.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 8px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.88rem;
  color: var(--text-secondary);
}

.feature-check {
  color: #6366f1;
  font-weight: 700;
  flex-shrink: 0;
}

/* Структура папок */
.folder-list { display: flex; flex-direction: column; gap: 8px; }

.folder-item { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; }

.folder-name {
  font-family: 'Courier New', monospace;
  font-size: 0.82rem;
  padding: 2px 8px;
  border-radius: 6px;
  flex-shrink: 0;
  color: #6366f1;
}
[data-theme="dark"] .folder-name { background: rgba(99,102,241,0.12); }
[data-theme="light"] .folder-name { background: rgba(79,70,229,0.08); }

.folder-desc { font-size: 0.85rem; color: var(--text-secondary); }

/* Автор */
.author-info { display: flex; flex-direction: column; gap: 8px; margin-top: 4px; }

.author-row {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 0.87rem;
  color: var(--text-secondary);
}

.author-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: var(--text-muted);
}

/* Кнопка */
.about-actions { display: flex; justify-content: center; }

.btn-primary-link {
  padding: 12px 28px;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 600;
  text-decoration: none;
  background: linear-gradient(135deg, #6366f1, #ec4899);
  color: #fff !important;
  transition: opacity 0.2s;
}
.btn-primary-link:hover { opacity: 0.87; }
</style>