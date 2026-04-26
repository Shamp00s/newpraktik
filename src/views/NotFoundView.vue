<template>
  <div class="nf-page">
    <div class="nf-content">

      <div class="nf-code">
        <span>4</span><span class="nf-zero">0</span><span>4</span>
      </div>

      <h1 class="nf-title">Страница не найдена</h1>
      <p class="nf-sub">Такого адреса не существует или страница была перемещена</p>

      <div class="nf-path">
        <code>{{ currentPath }}</code>
      </div>

      <div class="nf-actions">
        <router-link to="/" class="nf-btn-primary">← На главную</router-link>
        <button @click="goBack" class="nf-btn-ghost">Назад</button>
      </div>

    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route  = useRoute();
const router = useRouter();

const currentPath = computed(() => route.fullPath);

const goBack = () => {
  if (window.history.length > 1) router.back();
  else router.push('/');
};
</script>

<style scoped>
@import "/src/css/globals.css";

.nf-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.nf-content {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  max-width: 420px;
  width: 100%;
}

/* Большие цифры 404 */
.nf-code {
  font-size: clamp(5rem, 20vw, 9rem);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -4px;
  display: flex;
  gap: 4px;
  color: var(--text-main);
}

.nf-zero {
  background: linear-gradient(135deg, #6366f1, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nf-title {
  font-size: 1.4rem;
  font-weight: 700;
  margin: 0;
  color: var(--text-main);
  text-transform: none !important;
  letter-spacing: -0.3px !important;
}

.nf-sub {
  font-size: 0.93rem;
  line-height: 1.6;
  margin: 0;
  color: var(--text-secondary);
}

/* Путь который не найден */
.nf-path {
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--bg-card);
}
.nf-path code {
  font-family: 'Courier New', monospace;
  font-size: 0.82rem;
  color: var(--neon-pink);
}

/* Кнопки */
.nf-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 8px;
}

.nf-btn-primary {
  padding: 12px 24px;
  border-radius: 12px;
  font-size: 0.92rem;
  font-weight: 600;
  text-decoration: none;
  background: linear-gradient(135deg, #6366f1, #ec4899);
  color: #fff !important;
  transition: opacity 0.2s, transform 0.2s;
}
.nf-btn-primary:hover { opacity: 0.87; transform: translateY(-1px); }

.nf-btn-ghost {
  padding: 11px 22px;
  border-radius: 12px;
  font-size: 0.92rem;
  font-weight: 500;
  cursor: pointer;
  background: transparent;
  border: 1.5px solid var(--border-color);
  color: var(--text-secondary);
  transition: border-color 0.2s, color 0.2s;
}
.nf-btn-ghost:hover { border-color: var(--neon-blue); color: var(--neon-blue); }

@media (max-width: 400px) {
  .nf-actions { flex-direction: column; width: 100%; }
  .nf-btn-primary, .nf-btn-ghost { width: 100%; text-align: center; }
}
</style>