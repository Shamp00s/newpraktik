<script setup>
import { ref, onMounted } from 'vue';
import { auth, db } from '../firebase.js';
import { onAuthStateChanged } from 'firebase/auth';
import {
  collection, query, where, onSnapshot,
  deleteDoc, doc, getDoc, addDoc, updateDoc
} from 'firebase/firestore';
import { useRouter } from 'vue-router';
 
const router = useRouter();
const user = ref(null);
const isAdmin = ref(false);
const userSkills = ref([]);
const userStats = ref({ xp: 0, level: 1 });
 
const newSkill = ref({ title: '', description: '', category: 'IT' });
const selectedTags = ref([]);
const showTagMenu = ref(false);
 
const AVAILABLE_TAGS = [
  'С нуля', 'Начинающий', 'Продвинутый', 'Профессионал',
  'Онлайн', 'Офлайн', 'Личная встреча', 'Воркшоп', 'Интенсив',
  'Разовая консультация', 'Долгосрочное менторство',
  'Программирование', 'Дизайн', 'Музыка', 'Иностранные языки',
  'Маркетинг', 'Фото и Видео', 'Психология', 'Бизнес',
  'Рисование', 'Кулинария', 'Танцы', 'Йога', 'Рукоделие', 'Спорт',
  'Саморазвитие', 'Публичные выступления', 'Тайм-менеджмент',
  'Лидерство', 'Копирайтинг', 'Грамотность',
  'Для студентов', 'Для детей', 'Для взрослых',
  'Индивидуально', 'Группа', 'Подготовка к экзаменам',
  'Обмен опытом', 'Взаимопомощь'
];
 
const calculateLevel = (xp) => Math.floor(xp / 100) + 1;
const xpProgress = (xp) => xp % 100;
const xpToNext = (xp) => 100 - xpProgress(xp);
 
const toggleTag = (tag) => {
  const idx = selectedTags.value.indexOf(tag);
  if (idx === -1) {
    if (selectedTags.value.length < 5) selectedTags.value.push(tag);
  } else {
    selectedTags.value.splice(idx, 1);
  }
};
 
onMounted(() => {
  onAuthStateChanged(auth, async (currentUser) => {
    if (currentUser) {
      user.value = currentUser;
      const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
      if (userDoc.exists()) {
        if (userDoc.data().role === 'admin') isAdmin.value = true;
        const xp = userDoc.data().xp || 0;
        userStats.value = { xp, level: calculateLevel(xp) };
      }
      loadSkills(currentUser.uid);
    } else {
      router.push('/auth');
    }
  });
});
 
const loadSkills = (uid) => {
  const q = isAdmin.value
    ? query(collection(db, 'skills'))
    : query(collection(db, 'skills'), where('userId', '==', uid));
  onSnapshot(q, (snapshot) => {
    userSkills.value = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  });
};
 
const addSkill = async () => {
  if (!newSkill.value.title.trim()) return;
  await addDoc(collection(db, 'skills'), {
    ...newSkill.value,
    tags: selectedTags.value,
    userId: user.value.uid,
    userName: user.value.displayName,
    createdAt: new Date()
  });
  const newXP = userStats.value.xp + 25;
  await updateDoc(doc(db, 'users', user.value.uid), { xp: newXP });
  userStats.value = { xp: newXP, level: calculateLevel(newXP) };
  newSkill.value = { title: '', description: '', category: 'IT' };
  selectedTags.value = [];
  showTagMenu.value = false;
};
 
const deleteSkill = async (id) => {
  if (confirm('Удалить этот навык?')) {
    await deleteDoc(doc(db, 'skills', id));
  }
};
</script>
 
<template>
  <div class="profile-page">
    <main class="container">
 
      <section class="user-display-card">
        <div class="profile-main-info">
          <img :src="user?.photoURL || 'https://via.placeholder.com/120'" class="avatar-img">
          <div class="info-text">
            <h1>
              {{ user?.displayName || 'Пользователь' }}
              <span v-if="isAdmin" class="admin-badge">ADMIN</span>
            </h1>
            <p class="user-email">{{ user?.email }}</p>
 
            <div class="xp-block">
              <div class="xp-header">
                <span class="level-badge">Уровень {{ userStats.level }}</span>
                <span class="xp-label">{{ userStats.xp }} XP</span>
              </div>
              <div class="xp-bar-track">
                <div class="xp-bar-fill" :style="{ width: xpProgress(userStats.xp) + '%' }"></div>
              </div>
              <p class="xp-hint">До следующего уровня: {{ xpToNext(userStats.xp) }} XP</p>
            </div>
 
            <router-link to="/settings" class="edit-profile-btn">⚙️ Настройки</router-link>
          </div>
        </div>
      </section>
 
      <section class="add-skill-section">
        <h3>Опубликовать новый навык</h3>
        <p class="form-hint">+25 XP за каждый опубликованный навык</p>
        <div class="skill-form">
          <input v-model="newSkill.title" type="text" placeholder="Название навыка">
          <textarea v-model="newSkill.description" placeholder="Описание навыка..."></textarea>
          <div class="form-row">
            <select v-model="newSkill.category" class="select-input">
              <option value="IT">IT</option>
              <option value="Music">Музыка</option>
              <option value="Design">Дизайн</option>
              <option value="NSFW">NSFW</option>
            </select>
            <button class="tag-toggle-btn" @click="showTagMenu = !showTagMenu" type="button">
              🏷️ Теги
              <span v-if="selectedTags.length > 0" class="tag-count">{{ selectedTags.length }}/5</span>
            </button>
          </div>
 
          <transition name="slide">
            <div v-if="showTagMenu" class="tag-menu">
              <p class="tag-hint">Выберите до 5 тегов</p>
              <div class="tag-cloud">
                <button
                  v-for="tag in AVAILABLE_TAGS" :key="tag"
                  @click="toggleTag(tag)"
                  :class="['tag-chip', { 'tag-chip--active': selectedTags.includes(tag) }]"
                  type="button"
                >{{ tag }}</button>
              </div>
            </div>
          </transition>
 
          <div v-if="selectedTags.length > 0" class="selected-tags">
            <span v-for="tag in selectedTags" :key="tag" class="tag-pill">
              {{ tag }} <button @click="toggleTag(tag)" class="tag-remove">×</button>
            </span>
          </div>
 
          <button @click="addSkill" class="publish-btn" :disabled="!newSkill.title.trim()">
            Опубликовать (+25 XP)
          </button>
        </div>
      </section>
 
      <h2 class="section-title">
        {{ isAdmin ? 'Модерация навыков' : 'Мои объявления' }}
        <span class="skills-count">{{ userSkills.length }}</span>
      </h2>
 
      <div class="skills-grid">
        <div v-for="skill in userSkills" :key="skill.id" class="skill-card">
          <div class="card-image-wrapper" v-if="skill.coverImage">
            <img :src="skill.coverImage" class="skill-cover">
          </div>
          <div class="card-body">
            <span class="category-tag">{{ skill.category }}</span>
            <h3>{{ skill.title }}</h3>
            <p v-if="isAdmin" class="author-label">Автор: {{ skill.userName }}</p>
            <div v-if="skill.tags && skill.tags.length" class="card-tags">
              <span v-for="tag in skill.tags.slice(0, 3)" :key="tag" class="tag-pill tag-pill--small">{{ tag }}</span>
            </div>
            <button @click="deleteSkill(skill.id)" class="delete-icon" title="Удалить">🗑️</button>
          </div>
        </div>
      </div>
 
      <div v-if="userSkills.length === 0" class="empty-skills">
        <p>Вы ещё не опубликовали ни одного навыка</p>
      </div>
 
    </main>
  </div>
</template>
 
<style scoped>
@import "/src/css/profile.css";
 
</style>