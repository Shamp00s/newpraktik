<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { auth, db } from '../firebase.js';
import { onAuthStateChanged } from 'firebase/auth'; // Добавили импорт
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';

const route = useRoute();
const userMaster = ref(null);
const masterSkills = ref([]);
const loading = ref(true);
const skill = ref(null);
// --- ДОБАВЛЕНО ДЛЯ ХЕДЕРА ---
const currentUser = ref(null);
const profileName = computed(() => currentUser.value?.displayName || 'Мой профиль');
// ----------------------------

const defaultAvatar = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';

onMounted(async () => {
  // --- ДОБАВЛЕНО: Следим за авторизацией ---
  onAuthStateChanged(auth, (user) => {
    currentUser.value = user;
  });
  // -----------------------------------------

  const userId = route.params.id;
  
  try {
    const userSnap = await getDoc(doc(db, 'users', userId));
    if (userSnap.exists()) {
      userMaster.value = userSnap.data();
      
      const q = query(collection(db, 'skills'), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      masterSkills.value = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    }
  } catch (e) {
    console.error("Ошибка:", e);
  } finally {
    loading.value = false;
  }
});
const startChat = async () => {
  if (!currentUser.value) {
    router.push('/auth');
    return;
  }

  const myId = currentUser.value.uid;
  const ownerId = skill.value.userId;

  // Если пытаемся написать самому себе
  if (myId === ownerId) {
    alert("Это ваш собственный навык!");
    return;
  }

  // Создаем ID чата (всегда одинаковый для одной пары людей)
  const chatId = myId < ownerId ? `${myId}_${ownerId}` : `${ownerId}_${myId}`;

  try {
    // Инициализируем чат в коллекции 'chats', чтобы он появился в списке
    await setDoc(doc(db, 'chats', chatId), {
      users: [myId, ownerId],
      lastUpdate: serverTimestamp(),
      lastMessage: `Запрос по навыку: ${skill.value.title}`,
      [`name_${myId}`]: currentUser.value.displayName || 'Пользователь',
      [`name_${ownerId}`]: skill.value.userName || 'Мастер'
    }, { merge: true });

    // Переходим в чат
    router.push(`/chat/${chatId}`);
  } catch (error) {
    console.error("Ошибка при создании чата:", error);
  }
};
</script>

<template>
  <div class="profile-page">

    <main class="container" v-if="!loading">
      <section v-if="userMaster" style="text-align: center;">
        <img :src="userMaster.photo || defaultAvatar" class="avatar-img">
        <h1 class="user-name-glitch">{{ userMaster.name }}</h1>
        <p class="admin-badge" v-if="userMaster.role === 'admin'" style="color: #ff007f; font-weight: bold;">
          Администратор
        </p>
      </section>

      <h2 style="margin-top: 40px;">Навыки мастера</h2>
      <div class="skills-grid">
        <div v-for="skill in masterSkills" :key="skill.id" class="skill-card">
          <router-link :to="'/skill/' + skill.id" class="skill-link" style="text-decoration: none; color: inherit;">
            <span class="category-tag">{{ skill.category }}</span>
            <h3>{{ skill.title }}</h3>
            <p style="color: var(--neon-blue);">Подробнее →</p>
          </router-link>
        </div>
        <p v-if="masterSkills.length === 0">Этот мастер еще не опубликовал ни одного навыка.</p>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import "/src/css/globals.css";

.avatar-img {
    width: 150px; 
    height: 150px;
    border-radius: 50%;
    border: 4px solid var(--neon-blue);
    object-fit: cover;
    margin-bottom: 20px;
}
.contact-btn {
  background: transparent;
  border: 1px solid #00d2ff;
  color: #00d2ff;
  padding: 12px 25px;
  cursor: pointer;
  font-size: 1rem;
  transition: 0.3s;
  margin-top: 20px;
}

.contact-btn:hover {
  background: #00d2ff;
  color: #000;
  box-shadow: 0 0 20px #00d2ff;
}

/* Стили для админской лычки */
.admin-badge {
  text-transform: uppercase;
  font-size: 12px;
  letter-spacing: 2px;
  margin-top: 5px;
  text-shadow: 0 0 5px #ff007f;
}
</style>