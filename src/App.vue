<script setup>
import { ref, onMounted, provide } from "vue";
import { auth, db } from "./firebase.js";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, updateDoc, serverTimestamp } from "firebase/firestore";
import { useRouter } from "vue-router";

import Toast      from "./components/Toast.vue";
import AppFooter  from "./components/AppFooter.vue";
import AppLoader  from "./components/AppLoader.vue";

const currentUser   = ref(null);
const toastRef      = ref(null);
const isSidebarOpen = ref(false);
const isLoading     = ref(false);
const currentTheme  = ref("dark");

const router = useRouter();

provide("showToast",  (text, type) => toastRef.value?.show(text, type));
provide("showLoader", () => { isLoading.value = true;  });
provide("hideLoader", () => { isLoading.value = false; });

function toggleTheme() {
  currentTheme.value = currentTheme.value === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", currentTheme.value);
  localStorage.setItem("user-theme", currentTheme.value);
}

// ← ИСПРАВЛЕНО: отдельная функция для сайдбара
function toggleThemeAndClose() {
  toggleTheme();
  isSidebarOpen.value = false;
}

const handleLogout = async () => {
  await signOut(auth).catch(console.error);
  isSidebarOpen.value = false;
  router.push("/auth");
};

onMounted(() => {
  const saved = localStorage.getItem("user-theme") || "dark";
  currentTheme.value = saved;
  document.documentElement.setAttribute("data-theme", saved);

  onAuthStateChanged(auth, (user) => {
    currentUser.value = user;
    if (user) {
      updateDoc(doc(db, "users", user.uid), { lastSeen: serverTimestamp() }).catch(() => {});
    }
  });
});
</script>

<template>
  <div class="app-wrapper">
    <AppLoader :show="isLoading" />

    <!-- ═══ ХЕДЕР (десктоп ≥1024px) ════════════════════════════════ -->
    <header class="main-header">
      <div class="header-inner">

        <router-link to="/" class="logo">Skill<span>Swap</span></router-link>

        <div class="header-search-wrap">
          <span class="hs-icon">🔍</span>
          <input class="header-search-input" type="text" placeholder="Найти навык или мастера..." />
        </div>

        <nav class="header-nav">
          <router-link to="/">🌐 Навыки</router-link>
          <router-link to="/users">👥 Мастера</router-link>
          <router-link v-if="currentUser" to="/chats">💬 Сообщения</router-link>
          <router-link  to="/leader"><span>🏅</span>Таблица лидеров</router-link>
        </nav>

        <div class="header-right">
          <button class="theme-toggle-mini" @click="toggleTheme" :title="currentTheme === 'dark' ? 'Светлая тема' : 'Тёмная тема'">
            {{ currentTheme === "dark" ? "☀️" : "🌙" }}
          </button>

          <template v-if="currentUser">
            <router-link to="/profile" class="profile-chip">
              <div class="micro-avatar">
                <img v-if="currentUser.photoURL" :src="currentUser.photoURL" alt="">
                <span v-else>{{ (currentUser.displayName || "U").charAt(0).toUpperCase() }}</span>
              </div>
              <span class="profile-name">{{ currentUser.displayName || "Профиль" }}</span>
            </router-link>
            <button @click="handleLogout" class="logout-btn">Выйти</button>
          </template>

          <router-link v-else to="/auth" class="login-btn">Войти →</router-link>
        </div>

      </div>
    </header>

    <!-- ═══ БУРГЕР (мобильные) ═══════════════════════════════════ -->
    <button class="menu-toggle" @click="isSidebarOpen = !isSidebarOpen">
      <span>{{ isSidebarOpen ? "✕" : "☰" }}</span>
    </button>

    <!-- ═══ САЙДБАР ═════════════════════════════════════════════ -->
    <transition name="sidebar-slide">
      <aside v-show="isSidebarOpen" class="sidebar">

        <div class="sidebar-head">
          <span class="sidebar-logo">SkillSwap</span>
          <button class="sidebar-close" @click="isSidebarOpen = false">✕</button>
        </div>

        <div v-if="currentUser" class="sidebar-user">
          <div class="sidebar-avatar">
            <img v-if="currentUser.photoURL" :src="currentUser.photoURL" alt="">
            <span v-else>{{ (currentUser.displayName || "U").charAt(0).toUpperCase() }}</span>
          </div>
          <div class="sidebar-user-info">
            <span class="sidebar-username">{{ currentUser.displayName || "Пользователь" }}</span>
            <span class="sidebar-useremail">{{ currentUser.email }}</span>
          </div>
        </div>

        <nav class="sidebar-nav">
          <router-link to="/"       class="nav-item" @click="isSidebarOpen = false"><span class="nav-icon">🌐</span> Все навыки</router-link>
          <router-link to="/users"  class="nav-item" @click="isSidebarOpen = false"><span class="nav-icon">👥</span> Пользователи</router-link>
          <router-link v-if="currentUser" to="/chats" class="nav-item" @click="isSidebarOpen = false"><span class="nav-icon">💬</span> Сообщения</router-link>
          <router-link  to="/leader" class="nav-item"><span class="nav-icon">🏅</span>Таблица лидеров</router-link>

          <div class="nav-divider"></div>

          <router-link v-if="currentUser" to="/profile"  class="nav-item" @click="isSidebarOpen = false"><span class="nav-icon">👤</span> Мой профиль</router-link>
          <router-link v-if="currentUser" to="/settings" class="nav-item" @click="isSidebarOpen = false"><span class="nav-icon">⚙️</span> Настройки</router-link>
          <router-link v-if="!currentUser" to="/auth"    class="nav-item" @click="isSidebarOpen = false"><span class="nav-icon">🔑</span> Войти</router-link>

          <div class="nav-divider"></div>

          <!-- ← ИСПРАВЛЕНО: отдельная функция вместо двух выражений в @click -->
          <button class="nav-item" @click="toggleThemeAndClose">
            <span class="nav-icon">{{ currentTheme === 'dark' ? '☀️' : '🌙' }}</span>
            {{ currentTheme === 'dark' ? 'Светлая тема' : 'Тёмная тема' }}
          </button>
        </nav>

        <div v-if="currentUser" class="sidebar-footer">
          <button @click="handleLogout" class="sidebar-logout">Выйти из аккаунта</button>
        </div>

      </aside>
    </transition>

    <transition name="overlay-fade">
      <div v-if="isSidebarOpen" class="overlay" @click="isSidebarOpen = false"></div>
    </transition>

    <div class="page-wrap">
      <main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
      <AppFooter />
    </div>

    <Toast ref="toastRef" />
  </div>
</template>

<style>
@import "/src/css/globals.css";

.app-wrapper { display: flex; flex-direction: column; min-height: 100vh; }
.page-wrap   { display: flex; flex-direction: column; flex: 1; }
.main-content { flex: 1; }

/* ═══ ХЕДЕР ════════════════════════════════════ */
.main-header { display: none; }

@media (min-width: 1024px) {
  .main-header {
    display: flex;
    position: fixed; top: 0; left: 0; right: 0;
    height: var(--header-height, 68px);
    background: var(--header-bg);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border-bottom: 1px solid var(--header-border);
    z-index: 1000;
    align-items: center;
  }
  .main-content { padding-top: var(--header-height, 68px); }
}

.header-inner {
  max-width: 1280px; margin: 0 auto; width: 100%;
  display: flex; align-items: center; gap: 12px;
  padding: 0 32px;
}

.logo {
  font-size: 1.35rem; font-weight: 800; letter-spacing: -0.5px;
  text-decoration: none; color: var(--text-main); flex-shrink: 0;
}
.logo span { color: var(--neon-blue); }

.header-search-wrap { position: relative; flex: 1; max-width: 340px; }
.hs-icon {
  position: absolute; left: 11px; top: 50%; transform: translateY(-50%);
  font-size: 0.88rem; pointer-events: none; opacity: 0.45;
}
.header-search-input {
  width: 100%; padding: 8px 12px 8px 34px;
  border-radius: 10px; font-size: 0.87rem; font-family: inherit;
  background: var(--bg-input); color: var(--text-main);
  border: 1.5px solid var(--border-color);
  transition: border-color 0.2s, box-shadow 0.2s; outline: none;
  box-sizing: border-box;
}
.header-search-input:focus {
  border-color: var(--neon-blue);
  box-shadow: 0 0 0 3px rgba(99,102,241,0.12);
}
.header-search-input::placeholder { color: var(--text-muted); }

.header-nav { display: flex; gap: 2px; }
.header-nav a {
  display: flex; align-items: center; gap: 5px;
  padding: 7px 12px; border-radius: 10px; text-decoration: none;
  font-size: 0.86rem; font-weight: 500; color: var(--text-secondary);
  transition: background 0.15s, color 0.15s; white-space: nowrap;
}
.header-nav a:hover,
.header-nav a.router-link-active { background: rgba(99,102,241,0.1); color: var(--neon-blue); }

.header-right { display: flex; align-items: center; gap: 8px; margin-left: auto; flex-shrink: 0; }

.theme-toggle-mini {
  width: 36px; height: 36px; border-radius: 10px;
  border: 1.5px solid var(--border-color); background: var(--bg-card);
  font-size: 1rem; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: border-color 0.2s, transform 0.2s; flex-shrink: 0;
}
.theme-toggle-mini:hover { border-color: var(--neon-blue); transform: rotate(20deg); }

.profile-chip {
  display: flex; align-items: center; gap: 8px;
  padding: 4px 12px 4px 4px; border-radius: 100px;
  text-decoration: none; border: 1.5px solid var(--border-color);
  background: var(--bg-card); transition: border-color 0.2s;
}
.profile-chip:hover { border-color: var(--neon-blue); }
.micro-avatar {
  width: 28px; height: 28px; border-radius: 50%; overflow: hidden;
  background: linear-gradient(135deg, var(--neon-blue), var(--neon-pink));
  display: flex; align-items: center; justify-content: center;
  font-size: 0.73rem; font-weight: 700; color: #fff; flex-shrink: 0;
}
.micro-avatar img { width: 100%; height: 100%; object-fit: cover; }
.profile-name {
  font-size: 0.85rem; font-weight: 500; color: var(--text-main);
  max-width: 100px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}

.logout-btn {
  padding: 7px 14px; border-radius: 10px; font-size: 0.83rem; font-weight: 500;
  cursor: pointer; transition: 0.2s; background: transparent;
  border: 1.5px solid var(--border-color); color: var(--text-secondary); font-family: inherit;
}
.logout-btn:hover { border-color: var(--neon-pink); color: var(--neon-pink); background: rgba(236,72,153,0.06); }

.login-btn {
  padding: 8px 18px; border-radius: 10px; font-size: 0.87rem; font-weight: 600;
  text-decoration: none; white-space: nowrap;
  background: linear-gradient(135deg, var(--neon-blue), var(--neon-pink));
  color: #fff !important; transition: opacity 0.2s, transform 0.2s;
}
.login-btn:hover { opacity: 0.85; transform: translateY(-1px); }

/* ═══ БУРГЕР ════════════════════════════════════ */
.menu-toggle { display: none; }
@media (max-width: 1023px) {
  .menu-toggle {
    display: flex; position: fixed; top: 14px; left: 14px; z-index: 1200;
    width: 44px; height: 44px; border-radius: 12px;
    border: 1.5px solid var(--border-color); background: var(--bg-card);
    color: var(--text-main); font-size: 1.1rem; cursor: pointer;
    align-items: center; justify-content: center;
    box-shadow: 0 2px 10px rgba(0,0,0,0.12); transition: border-color 0.2s;
    font-family: inherit;
  }
  .menu-toggle:hover { border-color: var(--neon-blue); }
}

/* ═══ САЙДБАР ═══════════════════════════════════ */
.sidebar { display: none; }
@media (max-width: 1023px) {
  .sidebar {
    display: flex; position: fixed; top: 0; left: 0;
    width: 300px; max-width: 88vw; height: 100vh;
    z-index: 1100; flex-direction: column; overflow-y: auto;
    background: var(--sidebar-bg); border-right: 1px solid var(--sidebar-border);
    box-shadow: 4px 0 24px rgba(0,0,0,0.18);
  }
}

.sidebar-head {
  display: flex; 
  align-items: center;
  justify-content: space-between;
  padding: 90px 20px 16px;
  border-bottom: 1px solid var(--sidebar-border); 
  flex-shrink: 0;
}
.sidebar-logo { font-size: 1.2rem; font-weight: 800; color: var(--neon-blue); }
.sidebar-close {
  width: 30px; height: 30px; border-radius: 8px;
  border: 1px solid var(--border-color); background: transparent;
  color: var(--text-secondary); font-size: 0.85rem; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  transition: 0.2s; font-family: inherit;
}
.sidebar-close:hover { border-color: var(--neon-pink); color: var(--neon-pink); }

.sidebar-user {
  display: flex; align-items: center; gap: 12px;
  padding: 16px 20px; border-bottom: 1px solid var(--sidebar-border); flex-shrink: 0;
}
.sidebar-avatar {
  width: 42px; height: 42px; border-radius: 50%; overflow: hidden;
  background: linear-gradient(135deg, var(--neon-blue), var(--neon-pink));
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; color: #fff; flex-shrink: 0; border: 2px solid var(--border-color);
}
.sidebar-avatar img { width: 100%; height: 100%; object-fit: cover; }
.sidebar-user-info { display: flex; flex-direction: column; gap: 2px; overflow: hidden; }
.sidebar-username { font-size: 0.9rem; font-weight: 600; color: var(--text-main); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sidebar-useremail { font-size: 0.72rem; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.sidebar-nav { flex: 1; padding: 10px; display: flex; flex-direction: column; gap: 2px; }
.nav-item {
  display: flex; align-items: center; gap: 12px;
  padding: 12px 14px; border-radius: 12px; text-decoration: none;
  font-size: 0.92rem; font-weight: 500; color: var(--text-main);
  transition: background 0.15s, color 0.15s;
  border: none; background: none; font-family: inherit;
  cursor: pointer; width: 100%; text-align: left;
}
.nav-item:hover { background: rgba(99,102,241,0.08); color: var(--neon-blue); }
.nav-item.router-link-active { background: rgba(99,102,241,0.11); color: var(--neon-blue); font-weight: 600; }
.nav-icon { font-size: 1rem; width: 20px; text-align: center; flex-shrink: 0; }
.nav-divider { height: 1px; background: var(--border-color); margin: 6px 4px; }

.sidebar-footer { padding: 14px; border-top: 1px solid var(--sidebar-border); flex-shrink: 0; }
.sidebar-logout {
  width: 100%; padding: 11px; border-radius: 12px;
  border: 1.5px solid var(--neon-pink); background: transparent;
  color: var(--neon-pink); font-size: 0.9rem; font-weight: 600;
  cursor: pointer; transition: background 0.2s; font-family: inherit;
}
.sidebar-logout:hover { background: rgba(236,72,153,0.1); }

/* ═══ ОВЕРЛЕЙ ═══════════════════════════════════ */
.overlay {
  position: fixed; inset: 0;
  background: rgba(0,0,0,0.45); backdrop-filter: blur(2px); z-index: 1050;
}

/* ═══ АНИМАЦИИ ══════════════════════════════════ */
.sidebar-slide-enter-active,
.sidebar-slide-leave-active { transition: transform 0.28s cubic-bezier(0.4,0,0.2,1); }
.sidebar-slide-enter-from,
.sidebar-slide-leave-to { transform: translateX(-100%); }

.overlay-fade-enter-active,
.overlay-fade-leave-active { transition: opacity 0.22s; }
.overlay-fade-enter-from,
.overlay-fade-leave-to { opacity: 0; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.16s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>