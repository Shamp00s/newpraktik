<template>
  <div class="about-page">
    <main class="container">
 
      <section class="about-hero">
        <h1>О проекте</h1>
        <p class="about-sub">SkillSwap — платформа для обмена знаниями и навыками между людьми</p>
      </section>
 
      <section class="about-section">
        <h2>Что такое SkillSwap?</h2>
        <p>SkillSwap — это веб-приложение, которое позволяет людям находить экспертов в разных областях и предлагать свои навыки в обмен. Вы можете опубликовать то, чему умеете учить, и найти того, кто научит вас чему-то новому.</p>
      </section>
 
      <section class="about-section">
        <h2>Возможности платформы</h2>
        <div class="features-grid">
          <div class="feature-card" v-for="f in features" :key="f.title">
            <span class="feature-icon">{{ f.icon }}</span>
            <h3>{{ f.title }}</h3>
            <p>{{ f.desc }}</p>
          </div>
        </div>
      </section>
 
      <section class="about-section">
        <h2>Технологии</h2>
        <div class="tech-row">
          <span class="tech-badge" v-for="t in techs" :key="t">{{ t }}</span>
        </div>
      </section>
 
      <section class="about-section">
        <h2>Контакты</h2>
        <p>По всем вопросам обращайтесь через встроенную систему сообщений или на email проекта.</p>
      </section>
 
    </main>
  </div>
</template>
 
<script setup>
const features = [
  { icon: '🌐', title: 'Публикация навыков', desc: 'Создайте объявление о своём умении с тегами и описанием' },
  { icon: '🔍', title: 'Поиск и фильтрация', desc: 'Найдите нужного эксперта по категории или тегам' },
  { icon: '💬', title: 'Встроенный чат', desc: 'Свяжитесь с мастером прямо на сайте без лишних шагов' },
  { icon: '⭐', title: 'Система XP', desc: 'Получайте опыт за активность и повышайте свой уровень' },
];
 
const techs = ['Vue 3', 'Vite', 'Vue Router', 'Firebase', 'Firestore', 'Composition API'];
</script>
 
<style scoped>
@import "/src/css/profile.css";
 
.about-page { min-height: 100vh; padding-top: 60px; }
 
.about-hero {
  text-align: center;
  padding: 48px 20px 32px;
  border: none !important;
  background: transparent !important;
  box-shadow: none !important;
}
 
.about-hero h1 {
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 700;
  margin: 0 0 12px;
  letter-spacing: -1px;
}
[data-theme="dark"] .about-hero h1 { color: #f1f1f8 !important; }
[data-theme="light"] .about-hero h1 { color: #111128 !important; }
 
.about-sub { font-size: 1.05rem; max-width: 480px; margin: 0 auto; }
[data-theme="dark"] .about-sub { color: #7777aa !important; }
[data-theme="light"] .about-sub { color: #666688 !important; }
 
.about-section h2 {
  font-size: 1.2rem;
  font-weight: 700;
  margin: 0 0 16px;
  letter-spacing: -0.3px;
}
[data-theme="dark"] .about-section h2 { color: #f1f1f8 !important; }
[data-theme="light"] .about-section h2 { color: #111128 !important; }
 
.about-section p { line-height: 1.7; margin: 0; }
[data-theme="dark"] .about-section p { color: #8888aa !important; }
[data-theme="light"] .about-section p { color: #555577 !important; }
 
.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}
 
.feature-card {
  padding: 20px;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
[data-theme="dark"] .feature-card { background: #1e1e30; border: 1px solid #2a2a3e; }
[data-theme="light"] .feature-card { background: #f8f8ff; border: 1px solid #e8e8f0; }
 
.feature-icon { font-size: 1.6rem; }
.feature-card h3 { font-size: 0.95rem; font-weight: 600; margin: 0; }
[data-theme="dark"] .feature-card h3 { color: #f1f1f8 !important; }
[data-theme="light"] .feature-card h3 { color: #111128 !important; }
.feature-card p { font-size: 0.85rem; margin: 0; }
 
.tech-row { display: flex; flex-wrap: wrap; gap: 8px; }
 
.tech-badge {
  padding: 6px 16px;
  border-radius: 100px;
  font-size: 0.85rem;
  font-weight: 500;
}
[data-theme="dark"] .tech-badge { background: rgba(99,102,241,0.12); border: 1px solid rgba(99,102,241,0.3); color: #818cf8; }
[data-theme="light"] .tech-badge { background: rgba(79,70,229,0.08); border: 1px solid rgba(79,70,229,0.2); color: #4f46e5; }
</style>