<script setup>
import { ref, onMounted, inject } from 'vue';
import { auth, db } from '../firebase.js';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, query, where, onSnapshot, deleteDoc, doc, getDoc, addDoc } from 'firebase/firestore';
import { useRouter } from 'vue-router';

// Подключаем модалку локально, а тост через инъекцию из App.vue
import ConfirmModal from '../components/ConfirmModal.vue';

const router = useRouter();
const showToast = inject('showToast');

const user = ref(null);
const isAdmin = ref(false);
const userSkills = ref([]);
const newSkill = ref({ title: '', description: '', category: 'IT' });

// Состояния для удаления
const showConfirm = ref(false);
const skillToDelete = ref(null);

onMounted(() => {
  onAuthStateChanged(auth, async (currentUser) => {
    if (currentUser) {
      user.value = currentUser;
      const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
      if (userDoc.exists() && userDoc.data().role === 'admin') isAdmin.value = true;
      loadSkills(currentUser.uid);
    } else {
      router.push('/auth');
    }
  });
});

const loadSkills = (uid) => {
  const q = isAdmin.value ? query(collection(db, 'skills')) : query(collection(db, 'skills'), where('userId', '==', uid));
  onSnapshot(q, (snapshot) => {
    userSkills.value = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  });
};

const confirmDelete = (id) => {
  skillToDelete.value = id;
  showConfirm.value = true;
};

const handleDelete = async () => {
  try {
    await deleteDoc(doc(db, 'skills', skillToDelete.value));
    showConfirm.value = false;
    showToast('Навык удален', 'success');
  } catch (e) {
    showToast('Ошибка удаления', 'error');
  }
};

const handleLogout = () => {
  signOut(auth).then(() => router.push('/auth'));
};

const addSkill = async () => {
  if (!newSkill.value.title) return;
  try {
    await addDoc(collection(db, 'skills'), {
      ...newSkill.value,
      userId: user.value.uid,
      userName: user.value.displayName || 'Мастер',
      createdAt: new Date()
    });
    newSkill.value = { title: '', description: '', category: 'IT' };
    showToast('Навык добавлен!', 'success');
  } catch (e) {
    showToast('Ошибка при добавлении', 'error');
  }
};
</script>

<template>
  <div class="profile-page container">
    <div class="user-display-card" v-if="user">
      <div class="profile-main-info">
        <h2 class="user-name-glitch">{{ user.displayName }}</h2>
        <p>{{ user.email }}</p>
        <div style="display: flex; gap: 10px; margin-top: 15px;">
          <router-link to="/settings" class="filter-btn">Настройки</router-link>
          <button @click="handleLogout" class="logout-link-simple">Выйти</button>
        </div>
      </div>
    </div>

    <section class="add-skill-card card">
      <h3>Добавить новый навык</h3>
      <input v-model="newSkill.title" placeholder="Название (например: Уроки гитары)" class="cyber-input">
      <textarea v-model="newSkill.description" placeholder="Описание..." class="cyber-input"></textarea>
      <select v-model="newSkill.category" class="cyber-input">
        <option>IT</option>
        <option>Music</option>
        <option>Design</option>
      </select>
      <button @click="addSkill" class="filter-btn active-cat" style="width: 100%; margin-top: 10px;">Опубликовать</button>
    </section>

    <h2 style="margin-top: 40px;">{{ isAdmin ? 'Все навыки (Админ)' : 'Мои навыки' }}</h2>
    <div class="skills-grid">
      <div v-for="skill in userSkills" :key="skill.id" class="skill-card">
        <span class="category-tag">{{ skill.category }}</span>
        <h3>{{ skill.title }}</h3>
        <button @click="confirmDelete(skill.id)" class="ban-btn">Удалить</button>
      </div>
    </div>

    <ConfirmModal 
      :show="showConfirm" 
      title="Удаление навыка" 
      message="Вы уверены? Это удалит навык навсегда." 
      @confirm="handleDelete" 
      @cancel="showConfirm = false" 
    />
  </div>
</template>

<style scoped>
@import "/src/css/profile.css";
/* Здесь можно оставить только специфичные стили профиля */
</style>