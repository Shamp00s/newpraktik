<script setup>
import { ref, computed, onMounted } from 'vue';
import { auth, db } from '../firebase.js';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
 
const currentUser = ref(null);
const allSkills = ref([]);
const searchQuery = ref('');
const selectedCategory = ref('Все');
const selectedTags = ref([]);
const showTagFilter = ref(false);
 
const CATEGORIES = ['Все', 'IT', 'Music', 'Design', 'NSFW', 'Byt'];
 
const availableTags = computed(() => {
  const tags = new Set();
  allSkills.value.forEach(skill => {
    if (skill.tags) skill.tags.forEach(t => tags.add(t));
  });
  return [...tags];
});
 
const toggleTag = (tag) => {
  const idx = selectedTags.value.indexOf(tag);
  if (idx === -1) selectedTags.value.push(tag);
  else selectedTags.value.splice(idx, 1);
};
 
const clearFilters = () => {
  selectedCategory.value = 'Все';
  selectedTags.value = [];
  searchQuery.value = '';
};
 
onMounted(() => {
  onAuthStateChanged(auth, (user) => { currentUser.value = user; });
  const q = query(collection(db, 'skills'), orderBy('createdAt', 'desc'));
  onSnapshot(q, (snapshot) => {
    allSkills.value = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  });
});
 
const filteredSkills = computed(() => {
  return allSkills.value.filter(skill => {
    const title = (skill.title || '').toLowerCase();
    const matchesSearch = title.includes(searchQuery.value.toLowerCase());
    const matchesCategory = selectedCategory.value === 'Все' || skill.category === selectedCategory.value;
    const matchesTags = selectedTags.value.length === 0
      || selectedTags.value.every(tag => skill.tags && skill.tags.includes(tag));
    return matchesSearch && matchesCategory && matchesTags;
  });
});
 
const activeFiltersCount = computed(() =>
  selectedTags.value.length + (selectedCategory.value !== 'Все' ? 1 : 0)
);
 
// Цвет категории
const categoryColor = (cat) => {
  const map = { IT: '#6366f1', Music: '#ec4899', Design: '#f59e0b', NSFW: '#ef4444' };
  return map[cat] || '#6366f1';
};
</script>
 
<template>
  <div class="main-page">
    <main class="container">
 
      <!-- Hero -->
      <div class="hero">
        <div class="hero-badge">Платформа обмена навыками</div>
        <h1 class="hero-title">Skill<span class="accent">Swap</span></h1>
        <p class="hero-sub">Найдите эксперта или поделитесь своими знаниями с другими</p>
      </div>
 
      <!-- Поиск -->
      <div class="search-wrap">
        <span class="search-icon">🔍</span>
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Поиск навыка..."
          class="search-input"
        >
        <button v-if="searchQuery" class="search-clear" @click="searchQuery = ''">×</button>
      </div>
 
      <!-- Фильтры -->
      <div class="filters-row">
        <div class="category-pills">
          <button
            v-for="cat in CATEGORIES"
            :key="cat"
            @click="selectedCategory = cat"
            :class="['cat-pill', { 'cat-pill--active': selectedCategory === cat }]"
          >
            {{ cat }}
          </button>
        </div>
 
        <div class="right-filters">
          <button class="tag-btn" @click="showTagFilter = !showTagFilter">
            🏷️ Теги
            <span v-if="selectedTags.length" class="badge">{{ selectedTags.length }}</span>
          </button>
          <button v-if="activeFiltersCount > 0" class="reset-btn" @click="clearFilters">
            Сбросить
          </button>
        </div>
      </div>
 
      <!-- Тег-дропдаун -->
      <transition name="slide">
        <div v-if="showTagFilter" class="tag-dropdown">
          <p class="dropdown-label">Выберите теги для фильтрации</p>
          <div v-if="availableTags.length" class="tag-cloud">
            <button
              v-for="tag in availableTags"
              :key="tag"
              @click="toggleTag(tag)"
              :class="['tag-chip', { 'tag-chip--on': selectedTags.includes(tag) }]"
            >{{ tag }}</button>
          </div>
          <p v-else class="dropdown-empty">Навыки с тегами появятся здесь</p>
        </div>
      </transition>
 
      <!-- Активные теги -->
      <div v-if="selectedTags.length" class="active-tags">
        <span v-for="tag in selectedTags" :key="tag" class="active-tag">
          {{ tag }} <button @click="toggleTag(tag)" class="tag-x">×</button>
        </span>
      </div>
 
      <!-- Счётчик результатов -->
      <div class="results-count" v-if="allSkills.length > 0">
        Найдено: <strong>{{ filteredSkills.length }}</strong> из {{ allSkills.length }}
      </div>
 
      <!-- Карточки -->
      <div class="cards-grid">
        <router-link
          v-for="skill in filteredSkills"
          :key="skill.id"
          :to="'/skill/' + skill.id"
          class="skill-card"
        >
          <div class="card-top">
            <span class="cat-label" :style="{ background: categoryColor(skill.category) + '22', color: categoryColor(skill.category) }">
              {{ skill.category }}
            </span>
          </div>
          <h3 class="card-title">{{ skill.title }}</h3>
          <p class="card-desc">{{ skill.description ? skill.description.substring(0, 100) + '...' : 'Описание не указано' }}</p>
          <div v-if="skill.tags && skill.tags.length" class="card-tags">
            <span v-for="tag in skill.tags.slice(0, 3)" :key="tag" class="mini-tag">{{ tag }}</span>
          </div>
          <div class="card-footer">
            <div class="author">
              <span class="author-dot"></span>
              {{ skill.userName || 'Аноним' }}
            </div>
            <span class="card-arrow">→</span>
          </div>
        </router-link>
      </div>
 
      <!-- Пусто -->
      <div v-if="filteredSkills.length === 0" class="empty-state">
        <div class="empty-icon">🔎</div>
        <p>Ничего не найдено</p>
        <button v-if="activeFiltersCount > 0 || searchQuery" @click="clearFilters" class="reset-btn">
          Сбросить фильтры
        </button>
      </div>
 
    </main>
  </div>
</template>
 
<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
@import "/src/css/globals.css";
@import "/src/css/main.css";
</style>