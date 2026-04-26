<script setup>
import { ref, computed, onMounted } from 'vue';
import { db, auth } from '../firebase.js';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, onSnapshot } from 'firebase/firestore';

const allUsers   = ref([]);
const currentUser = ref(null);
const isLoading  = ref(true);
const searchQuery = ref('');

const defaultAvatar = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';

onMounted(() => {
  onAuthStateChanged(auth, (user) => { currentUser.value = user; });

  onSnapshot(collection(db, 'users'), (snapshot) => {
    allUsers.value = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    isLoading.value = false;
  });
});

// Сортировка по XP + фильтр по имени
const leaderboard = computed(() => {
  const q = searchQuery.value.toLowerCase();
  return allUsers.value
    .filter(u => !q || (u.name || '').toLowerCase().includes(q))
    .sort((a, b) => (b.xp || 0) - (a.xp || 0))
    .map((u, i) => ({ ...u, rank: i + 1 }));
});

const calculateLevel = (xp) => Math.floor((xp || 0) / 100) + 1;
const xpProgress    = (xp) => (xp || 0) % 100;

// Медали для топ-3
const medal = (rank) => {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return null;
};

// Цвет строки для текущего пользователя
const isMe = (userId) => currentUser.value?.uid === userId;
</script>

<template>
  <div class="lb-page">
    <main class="container">

      <!-- Шапка -->
      <div class="lb-hero">
        <h1 class="lb-title">🏆 Таблица лидеров</h1>
        <p class="lb-sub">Рейтинг участников по опыту (XP)</p>

        <!-- Поиск -->
        <div class="lb-search-wrap">
          <span class="lb-search-icon">🔍</span>
          <input
            v-model="searchQuery"
            type="text"
            class="lb-search"
            placeholder="Найти участника..."
          >
        </div>
      </div>

      <!-- Топ-3 подиум -->
      <div v-if="!isLoading && leaderboard.length >= 3" class="lb-podium">
        <!-- 2 место -->
        <div class="podium-item podium-2">
          <router-link :to="'/user/' + leaderboard[1].id" class="podium-avatar-link">
            <img :src="leaderboard[1].photo || defaultAvatar" class="podium-avatar">
            <span class="podium-medal">🥈</span>
          </router-link>
          <p class="podium-name">{{ leaderboard[1].name || 'Участник' }}</p>
          <p class="podium-xp">{{ leaderboard[1].xp || 0 }} XP</p>
          <div class="podium-block podium-block--2">2</div>
        </div>
        <!-- 1 место -->
        <div class="podium-item podium-1">
          <router-link :to="'/user/' + leaderboard[0].id" class="podium-avatar-link">
            <img :src="leaderboard[0].photo || defaultAvatar" class="podium-avatar podium-avatar--1">
            <span class="podium-medal">🥇</span>
          </router-link>
          <p class="podium-name">{{ leaderboard[0].name || 'Участник' }}</p>
          <p class="podium-xp">{{ leaderboard[0].xp || 0 }} XP</p>
          <div class="podium-block podium-block--1">1</div>
        </div>
        <!-- 3 место -->
        <div class="podium-item podium-3">
          <router-link :to="'/user/' + leaderboard[2].id" class="podium-avatar-link">
            <img :src="leaderboard[2].photo || defaultAvatar" class="podium-avatar">
            <span class="podium-medal">🥉</span>
          </router-link>
          <p class="podium-name">{{ leaderboard[2].name || 'Участник' }}</p>
          <p class="podium-xp">{{ leaderboard[2].xp || 0 }} XP</p>
          <div class="podium-block podium-block--3">3</div>
        </div>
      </div>

      <!-- Загрузка -->
      <div v-if="isLoading" class="lb-loader">
        <div class="lb-spinner"></div>
        <p>Загрузка рейтинга...</p>
      </div>

      <!-- Полная таблица -->
      <div v-else class="lb-table-wrap">
        <div class="lb-table-header">
          <span>#</span>
          <span>Участник</span>
          <span>Уровень</span>
          <span>Прогресс</span>
          <span>XP</span>
        </div>

        <div
          v-for="user in leaderboard"
          :key="user.id"
          :class="['lb-row', { 'lb-row--me': isMe(user.id), 'lb-row--top': user.rank <= 3 }]"
        >
          <!-- Место -->
          <div class="lb-rank">
            <span v-if="medal(user.rank)" class="lb-medal">{{ medal(user.rank) }}</span>
            <span v-else class="lb-rank-num">{{ user.rank }}</span>
          </div>

          <!-- Аватар + имя -->
          <router-link :to="'/user/' + user.id" class="lb-user">
            <div class="lb-avatar">
              <img :src="user.photo || defaultAvatar" :alt="user.name">
            </div>
            <div class="lb-user-info">
              <span class="lb-name">
                {{ user.name || 'Участник' }}
                <span v-if="isMe(user.id)" class="lb-me-badge">Вы</span>
                <span v-if="user.role === 'admin'" class="lb-admin-badge">Admin</span>
              </span>
              <span class="lb-email">{{ user.email || '' }}</span>
            </div>
          </router-link>

          <!-- Уровень -->
          <div class="lb-level">
            <span class="lb-level-badge">{{ calculateLevel(user.xp) }} ур.</span>
          </div>

          <!-- Прогресс бар -->
          <div class="lb-progress-wrap">
            <div class="lb-progress-track">
              <div
                class="lb-progress-fill"
                :style="{ width: xpProgress(user.xp) + '%' }"
              ></div>
            </div>
            <span class="lb-progress-label">{{ xpProgress(user.xp) }}/100</span>
          </div>

          <!-- XP -->
          <div class="lb-xp">{{ user.xp || 0 }}</div>
        </div>

        <div v-if="leaderboard.length === 0" class="lb-empty">
          <p>Никого не найдено</p>
        </div>
      </div>

      <!-- Моя позиция (если не в топе) -->
      <div v-if="currentUser && !isLoading" class="lb-my-pos">
        <p>
          Ваша позиция:
          <strong>#{{ leaderboard.find(u => isMe(u.id))?.rank || '—' }}</strong>
          из {{ leaderboard.length }}
        </p>
      </div>

    </main>
  </div>
</template>

<style scoped>
@import "/src/css/globals.css";

.lb-page { min-height: 100vh; padding-bottom: 60px; }

/* ── ГЕРОЙ ─────────────────────────────────── */
.lb-hero {
  text-align: center;
  padding: 40px 20px 32px;
}

.lb-title {
  font-size: clamp(1.8rem, 4vw, 2.6rem);
  font-weight: 800;
  margin: 0 0 8px;
  letter-spacing: -1px;
  text-transform: none !important;
  color: var(--text-main);
}

.lb-sub {
  font-size: 0.95rem;
  color: var(--text-secondary);
  margin: 0 0 24px;
}

.lb-search-wrap {
  position: relative;
  max-width: 400px;
  margin: 0 auto;
}
.lb-search-icon {
  position: absolute; left: 13px; top: 50%;
  transform: translateY(-50%); font-size: 0.9rem; pointer-events: none;
}
.lb-search {
  width: 100%; padding: 11px 14px 11px 38px;
  border-radius: 12px; font-size: 0.92rem;
  background: var(--bg-input); border: 1.5px solid var(--border-color);
  color: var(--text-main); outline: none; box-sizing: border-box;
  transition: border-color 0.2s;
}
.lb-search:focus { border-color: var(--neon-blue); }
.lb-search::placeholder { color: var(--text-muted); }

/* ── ПОДИУМ ────────────────────────────────── */
.lb-podium {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  gap: 12px;
  margin-bottom: 36px;
  padding: 0 16px;
}

.podium-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  flex: 1;
  max-width: 160px;
}

.podium-avatar-link { position: relative; display: inline-block; }

.podium-avatar {
  width: 64px; height: 64px;
  border-radius: 50%; object-fit: cover;
  border: 3px solid var(--border-color);
}
.podium-avatar--1 {
  width: 80px; height: 80px;
  border-color: #f59e0b;
  box-shadow: 0 0 20px rgba(245,158,11,0.3);
}
.podium-medal {
  position: absolute; bottom: -4px; right: -4px;
  font-size: 1.1rem;
}

.podium-name {
  font-size: 0.82rem; font-weight: 600; margin: 0;
  color: var(--text-main); text-align: center;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 120px;
}
.podium-xp {
  font-size: 0.75rem; margin: 0;
  color: var(--text-muted);
}

.podium-block {
  width: 100%; border-radius: 10px 10px 0 0;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.2rem; font-weight: 800; color: #fff;
}
.podium-block--1 { height: 80px; background: linear-gradient(180deg, #f59e0b, #d97706); }
.podium-block--2 { height: 60px; background: linear-gradient(180deg, #9ca3af, #6b7280); }
.podium-block--3 { height: 46px; background: linear-gradient(180deg, #cd7c3a, #a85f28); }

/* ── ЛОАДЕР ────────────────────────────────── */
.lb-loader {
  display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 60px;
}
.lb-spinner {
  width: 32px; height: 32px; border-radius: 50%;
  border: 3px solid var(--border-color); border-top-color: var(--neon-blue);
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.lb-loader p { color: var(--text-muted); margin: 0; font-size: 0.9rem; }

/* ── ТАБЛИЦА ───────────────────────────────── */
.lb-table-wrap {
  background: var(--bg-card);
  border: 1.5px solid var(--border-color);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: var(--card-shadow);
}

.lb-table-header {
  display: grid;
  grid-template-columns: 52px 1fr 90px 160px 80px;
  padding: 12px 20px;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-muted);
}

.lb-row {
  display: grid;
  grid-template-columns: 52px 1fr 90px 160px 80px;
  align-items: center;
  padding: 14px 20px;
  border-bottom: 1px solid var(--border-color);
  transition: background 0.15s;
  gap: 8px;
}
.lb-row:last-child { border-bottom: none; }
.lb-row:hover { background: var(--bg-card-hover); }

.lb-row--me {
  background: rgba(99,102,241,0.06) !important;
  border-left: 3px solid var(--neon-blue);
}
.lb-row--top .lb-rank-num { font-weight: 700; color: var(--neon-blue); }

/* Ранг */
.lb-rank { display: flex; align-items: center; justify-content: center; }
.lb-medal { font-size: 1.3rem; }
.lb-rank-num {
  font-size: 0.88rem; font-weight: 600;
  color: var(--text-muted); width: 24px; text-align: center;
}

/* Пользователь */
.lb-user {
  display: flex; align-items: center; gap: 12px;
  text-decoration: none; min-width: 0;
}
.lb-avatar {
  width: 38px; height: 38px; border-radius: 50%;
  overflow: hidden; flex-shrink: 0;
  border: 2px solid var(--border-color);
}
.lb-avatar img { width: 100%; height: 100%; object-fit: cover; }
.lb-user-info { display: flex; flex-direction: column; min-width: 0; }
.lb-name {
  font-size: 0.9rem; font-weight: 600;
  color: var(--text-main);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  display: flex; align-items: center; gap: 6px;
}
.lb-email {
  font-size: 0.72rem; color: var(--text-muted);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}

.lb-me-badge {
  padding: 1px 7px; border-radius: 100px; font-size: 0.65rem; font-weight: 700;
  background: rgba(99,102,241,0.15); color: #818cf8; flex-shrink: 0;
}
.lb-admin-badge {
  padding: 1px 7px; border-radius: 100px; font-size: 0.65rem; font-weight: 700;
  background: linear-gradient(135deg, #6366f1, #ec4899); color: #fff; flex-shrink: 0;
}

/* Уровень */
.lb-level { display: flex; justify-content: center; }
.lb-level-badge {
  padding: 3px 10px; border-radius: 100px; font-size: 0.78rem; font-weight: 700;
  background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff;
}

/* Прогресс */
.lb-progress-wrap { display: flex; align-items: center; gap: 8px; }
.lb-progress-track {
  flex: 1; height: 7px; border-radius: 100px; overflow: hidden;
  background: var(--border-color);
}
.lb-progress-fill {
  height: 100%; border-radius: 100px;
  background: linear-gradient(90deg, #6366f1, #ec4899);
  transition: width 0.5s ease;
}
.lb-progress-label { font-size: 0.7rem; color: var(--text-muted); flex-shrink: 0; }

/* XP */
.lb-xp {
  font-size: 0.92rem; font-weight: 700;
  color: var(--neon-blue); text-align: right;
}

/* Пусто */
.lb-empty { padding: 48px; text-align: center; color: var(--text-muted); }

/* Моя позиция */
.lb-my-pos {
  text-align: center;
  margin-top: 20px;
  font-size: 0.88rem;
  color: var(--text-muted);
}
.lb-my-pos strong { color: var(--neon-blue); }

/* ── АДАПТИВ ───────────────────────────────── */
@media (max-width: 700px) {
  .lb-table-header { display: none; }
  .lb-row {
    grid-template-columns: 40px 1fr 70px;
    grid-template-rows: auto auto;
  }
  .lb-level { display: none; }
  .lb-progress-wrap { display: none; }
  .lb-xp { font-size: 0.85rem; }
  .lb-podium { gap: 8px; }
  .podium-avatar { width: 50px; height: 50px; }
  .podium-avatar--1 { width: 64px; height: 64px; }
}

@media (max-width: 480px) {
  .lb-podium { display: none; } /* На очень маленьких — только таблица */
}
</style>