<!-- <template>
  <footer class="app-footer">
    <div class="footer-container">
      <div class="footer-brand">
        <span class="footer-logo">Skill<span class="accent">Swap</span></span>
        <p class="footer-tagline">Платформа обмена навыками</p>
      </div>
 
      <div class="footer-links">
        <div class="footer-col">
          <p class="col-title">Навигация</p>
          <router-link to="/">Все навыки</router-link>
          <router-link to="/users">Пользователи</router-link>
          <router-link to="/about">О проекте</router-link>
        </div>
        <div class="footer-col">
          <p class="col-title">Аккаунт</p>
          <router-link to="/profile">Мой профиль</router-link>
          <router-link to="/chats">Сообщения</router-link>
          <router-link to="/settings">Настройки</router-link>
        </div>
      </div>
    </div>
 
    <div class="footer-bottom">
      <p>© {{ new Date().getFullYear() }} SkillSwap. Все права защищены.</p>
    </div>
  </footer>
</template>
 
<style scoped>
.app-footer {
  margin-top: auto;
  border-top: 1px solid var(--border-color, #2a2a3e);
}
[data-theme="dark"] .app-footer { background: #0a0a14; }
[data-theme="light"] .app-footer { background: #ffffff; }
 
.footer-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px 32px 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 40px;
  flex-wrap: wrap;
}
 
.footer-logo {
  font-size: 1.3rem;
  font-weight: 800;
  letter-spacing: -0.5px;
}
[data-theme="dark"] .footer-logo { color: #f1f1f8; }
[data-theme="light"] .footer-logo { color: #111128; }
.accent { color: var(--neon-blue, #6366f1); }
 
.footer-tagline {
  font-size: 0.82rem;
  margin: 6px 0 0;
}
[data-theme="dark"] .footer-tagline { color: #5555aa; }
[data-theme="light"] .footer-tagline { color: #aaaacc; }
 
.footer-links { display: flex; gap: 48px; flex-wrap: wrap; }
 
.footer-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
 
.col-title {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  margin: 0 0 4px;
}
[data-theme="dark"] .col-title { color: #4444aa; }
[data-theme="light"] .col-title { color: #bbbbdd; }
 
.footer-col a {
  font-size: 0.88rem;
  text-decoration: none;
  transition: color 0.2s;
}
[data-theme="dark"] .footer-col a { color: #7777aa; }
[data-theme="light"] .footer-col a { color: #666688; }
.footer-col a:hover { color: var(--neon-blue, #6366f1) !important; }
 
.footer-bottom {
  border-top: 1px solid var(--border-color, #2a2a3e);
  padding: 16px 32px;
  text-align: center;
}
[data-theme="dark"] .footer-bottom p { color: #3333aa; font-size: 0.8rem; }
[data-theme="light"] .footer-bottom p { color: #ccccdd; font-size: 0.8rem; }
</style> -->