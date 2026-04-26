<script setup>
import { ref, computed, onMounted } from 'vue';
import { auth, db } from '../firebase.js';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot, doc, getDoc, deleteDoc } from 'firebase/firestore';

const allUsers = ref([]);
const currentUser = ref(null);
const isAdmin = ref(false); 
const searchQuery = ref('');
const defaultAvatar = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';

onMounted(() => {
  onAuthStateChanged(auth, async (user) => {
    currentUser.value = user;
    if (user) {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists() && userDoc.data().role === 'admin') {
        isAdmin.value = true;
      }
    }
  });

  onSnapshot(collection(db, 'users'), (snapshot) => {
    allUsers.value = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  });
});

const handleBanUser = async (userId) => {
  if (confirm("Вы уверены, что хотите забанить пользователя? Его профиль будет удален.")) {
    try {
      await deleteDoc(doc(db, 'users', userId));
      alert("Пользователь удален из системы.");
    } catch (e) {
      console.error("Ошибка при удалении:", e);
      alert("Недостаточно прав для удаления.");
    }
  }
};

const filteredUsers = computed(() => {
  const queryText = searchQuery.value.toLowerCase();
  return allUsers.value.filter(user => {
    const isNotMe = user.id !== currentUser.value?.uid;
    const matchesSearch = user.name?.toLowerCase().includes(queryText);
    return isNotMe && matchesSearch;
  });
});
</script>

<template>
  <div class="profile-page">
    <main class="container">
      <section class="users-intro">
        <h1>Мастера Сообщества</h1>
        <p>Найдите эксперта для обмена опытом</p>
        <div class="search-wrapper">
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="Поиск мастера по имени..." 
            class="cyber-input"
          >
        </div>
      </section>

      <div class="users-grid">
        <div v-for="user in filteredUsers" :key="user.id" class="user-card">
          <div class="user-card-content">
            <img 
              :src="user.photo || defaultAvatar" 
              class="user-avatar-list"
            >
            <div class="user-info">
              <h3>{{ user.name || 'Анонимный мастер' }}</h3>
              <p class="user-status">
                {{ user.role === 'admin' ? 'Администратор' : 'Участник SkillSwap' }}
              </p>
            </div>
          </div>
          
          <div class="card-actions">
            <router-link :to="'/user/' + user.id" class="view-profile-btn">
              Профиль
            </router-link>
            
            <button 
              v-if="isAdmin" 
              @click="handleBanUser(user.id)" 
              class="ban-btn"
            >
              Забанить
            </button>
          </div>
        </div>
      </div>

      <div v-if="filteredUsers.length === 0" class="empty-state">
        <p>Мастер с таким именем не найден...</p>
      </div>
    </main>
  </div>
</template>

<style scoped>
/* Импортируем глобальные переменные */
@import "/src/css/globals.css";
/* .profile-page {
  background-color: var(--bg-main) !important;
  min-height: 100vh;
  padding-top: 40px;
  transition: background-color 0.3s ease;
} */

.users-intro {
  text-align: center;
  background: var(--bg-card) !important;
  border: 1px solid var(--border-color) !important;
  border-radius: 24px;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: var(--card-shadow, 0 10px 30px rgba(0,0,0,0.05));
}

.search-wrapper {
  margin-top: 20px;
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
}

.users-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.user-card {
  background: var(--bg-card) !important;
  border: 1px solid var(--border-color) !important;
  padding: 24px;
  border-radius: 20px;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.user-card:hover {
  border-color: var(--neon-blue);
  transform: translateY(-5px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
}

.user-card-content {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}

.user-avatar-list {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  border: 2px solid var(--neon-blue);
  object-fit: cover;
}

.user-info h3 {
  margin: 0;
  font-size: 1.1rem;
  color: var(--text-main) !important;
}

.user-status {
  font-size: 0.8rem;
  color: var(--text-muted) !important;
  margin-top: 4px;
}

.card-actions {
  display: flex;
  gap: 10px;
}

.view-profile-btn {
  flex: 1;
  background: var(--bg-main);
  border: 1.5px solid var(--neon-blue);
  color: var(--neon-blue) !important;
  padding: 10px;
  border-radius: 12px;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 600;
  text-align: center;
  transition: 0.2s;
}

.view-profile-btn:hover {
  background: var(--neon-blue);
  color: #ffffff !important;
}

.ban-btn {
  background: transparent;
  border: 1.5px solid var(--neon-pink);
  color: var(--neon-pink) !important;
  padding: 10px 15px;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: 0.2s;
}

.ban-btn:hover {
  background: var(--neon-pink);
  color: #ffffff !important;
}

/* Мобильная адаптация */
@media (max-width: 480px) {
  .users-intro { padding: 20px; border-radius: 16px; }
  .user-card { padding: 16px; }
}


</style>