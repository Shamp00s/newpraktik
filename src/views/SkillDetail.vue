<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { db, auth } from '../firebase.js';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
 
const route = useRoute();
const router = useRouter();
const skillId = route.params.id;
 
const skill = ref(null);
const currentUser = ref(null);
const loading = ref(true);
const isOwner = ref(false);
 
onMounted(() => {
  onAuthStateChanged(auth, (user) => {
    currentUser.value = user;
    if (skill.value && user) {
      isOwner.value = user.uid === skill.value.userId;
    }
  });
  loadSkill();
});
 
const loadSkill = async () => {
  try {
    const docSnap = await getDoc(doc(db, 'skills', skillId));
    if (docSnap.exists()) {
      skill.value = docSnap.data();
      if (currentUser.value) {
        isOwner.value = currentUser.value.uid === skill.value.userId;
      }
    }
  } catch (error) {
    console.error('Ошибка загрузки навыка:', error);
  } finally {
    loading.value = false;
  }
};
 
const startChat = async () => {
  if (!currentUser.value) { router.push('/auth'); return; }
  if (isOwner.value) { alert('Это ваш собственный навык!'); return; }
 
  const myId = currentUser.value.uid;
  const ownerId = skill.value.userId;
  const chatId = myId < ownerId ? `${myId}_${ownerId}` : `${ownerId}_${myId}`;
 
  try {
    await setDoc(doc(db, 'chats', chatId), {
      users: [myId, ownerId],
      lastUpdate: serverTimestamp(),
      lastMessage: `Запрос по навыку: ${skill.value.title}`,
      [`name_${myId}`]: currentUser.value.displayName || 'Пользователь',
      [`name_${ownerId}`]: skill.value.userName || 'Мастер'
    }, { merge: true });
    router.push(`/chat/${chatId}`);
  } catch (error) {
    console.error('Ошибка при создании чата:', error);
  }
};
 
const categoryColor = (cat) => {
  const map = { IT: '#6366f1', Music: '#ec4899', Design: '#f59e0b', NSFW: '#ef4444' };
  return map[cat] || '#6366f1';
};
</script>
 
<template>
  <div class="detail-page">
    <main class="container">
 
      <!-- Загрузка -->
      <div v-if="loading" class="loader">
        <div class="loader-spinner"></div>
        <p>Загрузка...</p>
      </div>
 
      <!-- Карточка навыка -->
      <div v-else-if="skill" class="detail-wrap">
 
        <!-- Хлебные крошки -->
        <div class="breadcrumb">
          <router-link to="/">Все навыки</router-link>
          <span>→</span>
          <span>{{ skill.title }}</span>
        </div>
 
        <div class="detail-card">
 
          <!-- Шапка -->
          <div class="detail-header">
            <span
              class="cat-badge"
              :style="{
                background: categoryColor(skill.category) + '20',
                color: categoryColor(skill.category),
                borderColor: categoryColor(skill.category) + '50'
              }"
            >{{ skill.category }}</span>
            <h1 class="detail-title">{{ skill.title }}</h1>
          </div>
 
          <div class="detail-divider"></div>
 
          <!-- Описание -->
          <div class="detail-section">
            <p class="section-label">Описание</p>
            <p class="detail-desc">{{ skill.description || 'Описание не указано' }}</p>
          </div>
 
          <!-- Теги -->
          <div v-if="skill.tags && skill.tags.length" class="detail-section">
            <p class="section-label">Теги</p>
            <div class="tags-row">
              <span v-for="tag in skill.tags" :key="tag" class="tag-chip">{{ tag }}</span>
            </div>
          </div>
 
          <div class="detail-divider"></div>
 
          <!-- Мастер -->
          <div class="master-row">
            <div class="master-avatar">
              {{ (skill.userName || 'М').charAt(0).toUpperCase() }}
            </div>
            <div class="master-info">
              <p class="master-label">Мастер</p>
              <p class="master-name">{{ skill.userName || 'Аноним' }}</p>
            </div>
          </div>
 
          <!-- Кнопки -->
          <div class="detail-actions">
            <button
              v-if="!isOwner"
              @click="startChat"
              class="contact-btn"
            >
              💬 Написать мастеру
            </button>
            <div v-else class="owner-note">
              Это ваш навык
            </div>
            <router-link to="/" class="back-btn">← Назад</router-link>
          </div>
 
        </div>
      </div>
 
      <!-- Не найдено -->
      <div v-else class="not-found">
        <p class="not-found-icon">🔍</p>
        <h2>Навык не найден</h2>
        <router-link to="/" class="back-btn">Вернуться на главную</router-link>
      </div>
 
    </main>
  </div>
</template>
 
<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
@import "/src/css/profile.css";
 
.detail-page {
  min-height: 100vh;
  padding-top: 60px;
  font-family: 'Outfit', sans-serif;
}
 
.container {
  max-width: 720px;
  margin: 0 auto;
  padding: 40px 24px;
}
 
/* --- ХЛЕБНЫЕ КРОШКИ --- */
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.85rem;
  margin-bottom: 24px;
}
[data-theme="dark"] .breadcrumb { color: #5555aa !important; }
[data-theme="light"] .breadcrumb { color: #9999bb !important; }
[data-theme="dark"] .breadcrumb a { color: #6366f1 !important; }
[data-theme="light"] .breadcrumb a { color: #4f46e5 !important; }
.breadcrumb a:hover { text-decoration: underline !important; }
 
/* --- ОСНОВНАЯ КАРТОЧКА --- */
.detail-card {
  border-radius: 20px;
  padding: 36px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}
[data-theme="dark"] .detail-card {
  background: #13131f;
  border: 1.5px solid #2a2a3e;
  box-shadow: 0 8px 40px rgba(0,0,0,0.4);
}
[data-theme="light"] .detail-card {
  background: #ffffff;
  border: 1.5px solid #e8e8f0;
  box-shadow: 0 4px 24px rgba(0,0,0,0.06);
}
 
/* --- ШАПКА --- */
.detail-header { display: flex; flex-direction: column; gap: 12px; }
 
.cat-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 100px;
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  border: 1px solid;
  width: fit-content;
}
 
.detail-title {
  font-size: clamp(1.6rem, 4vw, 2.2rem);
  font-weight: 700;
  line-height: 1.2;
  margin: 0;
  text-transform: none !important;
  letter-spacing: -0.5px !important;
}
[data-theme="dark"] .detail-title { color: #f1f1f8 !important; }
[data-theme="light"] .detail-title { color: #111128 !important; }
 
/* --- РАЗДЕЛИТЕЛЬ --- */
.detail-divider {
  height: 1px;
}
[data-theme="dark"] .detail-divider { background: #2a2a3e; }
[data-theme="light"] .detail-divider { background: #f0f0f8; }
 
/* --- СЕКЦИИ --- */
.detail-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: transparent !important;
  border: none !important;
  box-shadow: none !important;
  padding: 0 !important;
  margin: 0 !important;
}
 
.section-label {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  margin: 0;
}
[data-theme="dark"] .section-label { color: #4444aa !important; }
[data-theme="light"] .section-label { color: #aaaacc !important; }
 
.detail-desc {
  font-size: 1rem;
  line-height: 1.7;
  margin: 0;
}
[data-theme="dark"] .detail-desc { color: #9999cc !important; }
[data-theme="light"] .detail-desc { color: #444466 !important; }
 
/* --- ТЕГИ --- */
.tags-row { display: flex; flex-wrap: wrap; gap: 8px; }
 
.tag-chip {
  padding: 5px 14px;
  border-radius: 100px;
  font-size: 0.82rem;
  font-weight: 500;
}
[data-theme="dark"] .tag-chip {
  background: #1e1e30;
  border: 1px solid #2a2a3e;
  color: #7777bb;
}
[data-theme="light"] .tag-chip {
  background: #f0f0f8;
  border: 1px solid #e0e0f0;
  color: #5555aa;
}
 
/* --- МАСТЕР --- */
.master-row {
  display: flex;
  align-items: center;
  gap: 14px;
}
 
.master-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #6366f1, #ec4899);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  font-weight: 700;
  color: #fff;
  flex-shrink: 0;
}
 
.master-label {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  margin: 0;
}
[data-theme="dark"] .master-label { color: #4444aa !important; }
[data-theme="light"] .master-label { color: #aaaacc !important; }
 
.master-name {
  font-size: 1rem;
  font-weight: 600;
  margin: 4px 0 0;
}
[data-theme="dark"] .master-name { color: #f1f1f8 !important; }
[data-theme="light"] .master-name { color: #111128 !important; }
 
/* --- КНОПКИ --- */
.detail-actions {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}
 
.contact-btn {
  padding: 13px 28px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, #6366f1, #ec4899);
  color: #fff !important;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  font-family: 'Outfit', sans-serif;
  transition: opacity 0.2s, transform 0.2s;
}
.contact-btn:hover { opacity: 0.9; transform: translateY(-2px); }
 
.back-btn {
  padding: 13px 20px;
  border-radius: 12px;
  font-size: 0.9rem;
  font-weight: 500;
  text-decoration: none !important;
  transition: 0.2s;
  font-family: 'Outfit', sans-serif;
}
[data-theme="dark"] .back-btn {
  background: #1e1e30;
  border: 1.5px solid #2a2a3e;
  color: #7777aa !important;
}
[data-theme="light"] .back-btn {
  background: #f4f4f8;
  border: 1.5px solid #e0e0f0;
  color: #555577 !important;
}
.back-btn:hover { border-color: #6366f1; color: #6366f1 !important; }
 
.owner-note {
  padding: 12px 20px;
  border-radius: 12px;
  font-size: 0.9rem;
  font-weight: 500;
}
[data-theme="dark"] .owner-note {
  background: #1e1e30;
  border: 1.5px solid #2a2a3e;
  color: #5555aa !important;
}
[data-theme="light"] .owner-note {
  background: #f4f4f8;
  border: 1.5px solid #e0e0f0;
  color: #aaaacc !important;
}
 
/* --- ЛОАДЕР --- */
.loader {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 80px 0;
}
.loader-spinner {
  width: 36px; height: 36px;
  border-radius: 50%;
  border: 3px solid #2a2a3e;
  border-top-color: #6366f1;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
[data-theme="dark"] .loader p { color: #5555aa !important; }
[data-theme="light"] .loader p { color: #aaaacc !important; }
 
/* --- НЕ НАЙДЕНО --- */
.not-found {
  text-align: center;
  padding: 80px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.not-found-icon { font-size: 3rem; }
[data-theme="dark"] .not-found h2 { color: #f1f1f8 !important; }
[data-theme="light"] .not-found h2 { color: #111128 !important; }
 
@media (max-width: 600px) {
  .detail-card { padding: 24px 20px; }
  .detail-actions { flex-direction: column; }
  .contact-btn, .back-btn { width: 100%; text-align: center; }
}
</style>