<script setup>
import { ref, onMounted } from 'vue';
import { db, auth } from '../firebase.js';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { useRouter } from 'vue-router';

const currentUser = ref(null);
const chats = ref([]);
const loading = ref(true);
const router = useRouter();

// 1. Проверка авторизации
onMounted(() => {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      currentUser.value = user;
      // Если в профиле нет displayName, создаем заглушку
      if (!user.displayName) {
        user.displayName = user.email.split('@')[0];
      }
      // После входа запускаем загрузку чатов
      loadChatsList(user.uid);
    } else {
      router.push('/auth');
    }
  });
});

// 2. Функция загрузки списка чатов
const loadChatsList = (userUid) => {
  const q = query(
    collection(db, 'chats'),
    where('users', 'array-contains', userUid)
  );

  onSnapshot(q, (snapshot) => {
    console.log("Получены данные чатов:", snapshot.size);
    
    const rawChats = snapshot.docs.map(doc => {
      const data = doc.data();
      // Находим ID собеседника
      const interlocutorId = data.users.find(id => id !== userUid);
      return { id: doc.id, interlocutorId, ...data };
    });

    // Сортируем вручную по дате (новые сверху)
    chats.value = rawChats.sort((a, b) => {
      const timeA = a.lastUpdate?.seconds || 0;
      const timeB = b.lastUpdate?.seconds || 0;
      return timeB - timeA;
    });

    loading.value = false;
  }, (error) => {
    console.error("Ошибка загрузки списка чатов:", error);
    loading.value = false;
  });
};
onMounted(() => {
  const savedTheme = localStorage.getItem('user-theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  
  // Твоя существующая логика onAuthStateChanged...
});
</script>

<template>
  <div class="profile-page">
    <!-- <header id="mainHeader">
      <div class="logo"><router-link to="/">SkillSwap</router-link></div>
      <nav class="main-nav">
        <ul>
          <li><router-link to="/">Все навыки</router-link></li>
          <li><router-link to="/users">Пользователи</router-link></li>
          <li><router-link to="/chats" class="chats-link-btn">💬 Сообщения</router-link></li>
        </ul>
      </nav>
      <div class="auth-controls">
        <router-link v-if="currentUser" to="/profile" class="header-profile-link">
          <span class="user-name-glitch">{{ profileName }}</span>
          <div class="user-avatar-wrapper">
            <img 
              v-if="currentUser.photoURL" 
              :src="currentUser.photoURL" 
              alt="Аватар" 
              class="user-avatar-img"
            />
            <div v-else class="user-avatar-placeholder">
              {{ (currentUser.displayName || currentUser.email || 'U').charAt(0).toUpperCase() }}
            </div>
          </div>
        </router-link>
        <router-link v-else to="/auth" class="header-login">Войти</router-link>
      </div>
    </header> -->

    <main class="container">
      <h2 class="page-title">Ваши диалоги</h2>
      
      <div v-if="loading" class="loader">Считывание данных из сети...</div>
      
      <div v-else class="chats-list">
        <div v-for="chat in chats" :key="chat.id" 
             @click="router.push(`/chat/${chat.id}`)" class="chat-item">
          
          <div class="user-avatar-wrapper item-avatar">
            <img 
              v-if="chat['photoURL_' + chat.interlocutorId]" 
              :src="chat['photoURL_' + chat.interlocutorId]" 
              alt="Аватар собеседника" 
              class="user-avatar-img"
            />
            <div v-else class="user-avatar-placeholder">
              {{ (chat['name_' + chat.interlocutorId] || 'U').charAt(0).toUpperCase() }}
            </div>
          </div>

          <div class="chat-info">
            <h3 class="user-name">
              {{ chat['name_' + chat.interlocutorId] || 'Пользователь' }}
            </h3>
            <p class="last-msg">{{ chat.lastMessage || 'Нет сообщений...' }}</p>
          </div>
          <div class="chat-arrow">→</div>
        </div>
        
        <div v-if="chats.length === 0" class="empty-msg">
          <p>У вас еще нет активных чатов.</p>
          <router-link to="/" class="back-home">Найти мастера</router-link>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import "/src/css/profile.css";
@import "/src/css/globals.css";
/* --- Общие стили аватарок (скопируй их из Main.vue, если их нет в profile.css) --- */
.user-avatar-wrapper {
  width: 40px; height: 40px; border-radius: 50%; 
  overflow: hidden; border: 2px solid #333;
  display: flex; align-items: center; justify-content: center; background: #111;
}
.user-avatar-img { width: 100%; height: 100%; object-fit: cover; }
.user-avatar-placeholder {
  width: 100%; height: 100%; display: flex; align-items: center; 
  justify-content: center; background: linear-gradient(45deg, #ff007f, #00d2ff);
  color: #fff; font-weight: bold; font-size: 1.2rem;
}

/* --- Стили списка чатов --- */
.chats-list { display: flex; flex-direction: column; gap: 12px; margin-top: 20px; }

.chat-item { 
  display: flex; gap: 15px; /* Отступ между авой и текстом */
  align-items: center;
  padding: 15px 20px; background: rgba(255,255,255,0.05); border-radius: 8px;
  border-left: 4px solid #ff007f; cursor: pointer; transition: 0.3s;
}

.chat-item:hover { background: rgba(255,0,127,0.1); transform: translateX(5px); }

/* Выравнивание текста */
.chat-info { flex: 1; /* Растягивает блок текста */ }

.user-name { color: #00d2ff; margin: 0; font-size: 1.1rem; }
.last-msg { color: #888; margin: 5px 0 0; font-size: 0.9rem; }
.chat-arrow { color: #ff007f; font-weight: bold; }
.loader, .empty-msg { text-align: center; margin-top: 50px; color: #666; }
.back-home { color: #00d2ff; text-decoration: none; border-bottom: 1px dashed; }
</style>