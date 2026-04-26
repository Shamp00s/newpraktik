<script setup>
import { ref, onMounted, inject } from 'vue';
import { auth, db, storage } from '../firebase.js';
import { updateProfile } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useRouter } from 'vue-router';

const router = useRouter();
const showToast = inject('showToast');

const user = auth.currentUser;
const newName    = ref(user?.displayName || '');
const newPhoto   = ref(user?.photoURL || '');
const photoFile  = ref(null);
const previewUrl = ref(null);
const isUploading = ref(false);

const currentTheme = ref(localStorage.getItem('user-theme') || 'dark');

const changeTheme = (theme) => {
  currentTheme.value = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('user-theme', theme);
};

const handleFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    photoFile.value = file;
    previewUrl.value = URL.createObjectURL(file);
  }
};

const saveSettings = async () => {
  isUploading.value = true;
  try {
    let finalPhotoUrl = newPhoto.value;
    if (photoFile.value) {
      const fileRef = storageRef(storage, `avatars/${user.uid}`);
      await uploadBytes(fileRef, photoFile.value);
      finalPhotoUrl = await getDownloadURL(fileRef);
    }
    await updateProfile(user, { displayName: newName.value, photoURL: finalPhotoUrl });
    await updateDoc(doc(db, 'users', user.uid), { name: newName.value, photo: finalPhotoUrl });
    showToast('Настройки сохранены!', 'success');
    router.push('/profile');
  } catch (e) {
    console.error(e);
    showToast('Ошибка сохранения', 'error');
  } finally {
    isUploading.value = false;
  }
};

onMounted(() => {
  document.documentElement.setAttribute('data-theme', currentTheme.value);
});
</script>

<template>
  <div class="settings-page">
    <main class="container">

      <div class="settings-header">
        <h1>Настройки</h1>
        <p>Управляйте профилем и внешним видом</p>
      </div>

      <!-- Тема -->
      <section class="settings-card">
        <h2 class="card-title">Оформление</h2>

        <div class="theme-row">
          <button
            @click="changeTheme('dark')"
            :class="['theme-btn', { 'theme-btn--active': currentTheme === 'dark' }]"
          >
            <span class="theme-icon">🌑</span>
            <span>Тёмная</span>
            <span v-if="currentTheme === 'dark'" class="theme-check">✓</span>
          </button>
          <button
            @click="changeTheme('light')"
            :class="['theme-btn', { 'theme-btn--active': currentTheme === 'light' }]"
          >
            <span class="theme-icon">☀️</span>
            <span>Светлая</span>
            <span v-if="currentTheme === 'light'" class="theme-check">✓</span>
          </button>
        </div>
      </section>

      <!-- Профиль -->
      <section class="settings-card">
        <h2 class="card-title">Профиль</h2>

        <div class="field-group">
          <label class="field-label">Отображаемое имя</label>
          <input v-model="newName" type="text" placeholder="Ваше имя">
        </div>

        <div class="field-group">
          <label class="field-label">Аватар</label>
          <div class="avatar-row">
            <div class="avatar-preview">
              <img v-if="previewUrl || newPhoto" :src="previewUrl || newPhoto" alt="Аватар">
              <span v-else class="avatar-placeholder">?</span>
            </div>
            <label class="file-btn">
              Выбрать фото
              <input type="file" @change="handleFileChange" accept="image/*" class="hidden-input">
            </label>
          </div>
        </div>

        <div class="settings-actions">
          <button @click="saveSettings" class="save-btn" :disabled="isUploading">
            {{ isUploading ? 'Сохранение...' : 'Сохранить изменения' }}
          </button>
          <router-link to="/profile" class="cancel-btn">Отмена</router-link>
        </div>
      </section>

    </main>
  </div>
</template>

<style scoped>
@import "/src/css/globals.css";

.settings-page {
  min-height: 100vh;
  padding-top: 80px;
  padding-bottom: 60px;
}

.settings-header {
  padding: 32px 0 24px;
}
.settings-header h1 {
  font-size: 1.8rem;
  font-weight: 700;
  margin: 0 0 6px;
  letter-spacing: -0.5px;
  color: var(--text-main);
}
.settings-header p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 0.95rem;
}

/* ── КАРТОЧКА ── */
.settings-card {
  background: var(--bg-card);
  border: 1.5px solid var(--border-color);
  border-radius: 16px;
  padding: 28px;
  margin-bottom: 20px;
  box-shadow: var(--card-shadow);
}

.card-title {
  font-size: 1rem;
  font-weight: 700;
  margin: 0 0 20px;
  color: var(--text-main);
  text-transform: none;
  letter-spacing: 0;
}

/* ── ТЕМА ── */
.theme-row {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.theme-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 20px;
  border-radius: 12px;
  border: 1.5px solid var(--border-color);
  background: var(--bg-card);
  color: var(--text-secondary);
  font-size: 0.95rem;
  font-weight: 500;
  cursor: pointer;
  transition: 0.2s;
  flex: 1;
  min-width: 140px;
}
.theme-btn:hover { border-color: var(--neon-blue); color: var(--neon-blue); }
.theme-btn--active {
  border-color: var(--neon-blue) !important;
  background: rgba(99,102,241,0.08) !important;
  color: var(--neon-blue) !important;
}

.theme-icon { font-size: 1.2rem; }
.theme-check { margin-left: auto; font-weight: 700; color: var(--neon-blue); }

/* ── ПОЛЯ ── */
.field-group {
  margin-bottom: 20px;
}

.field-label {
  display: block;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-muted);
  letter-spacing: 0.5px;
  text-transform: uppercase;
  margin-bottom: 8px;
}

/* ── АВАТАР ── */
.avatar-row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.avatar-preview {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: var(--bg-card-hover);
}
.avatar-preview img { width: 100%; height: 100%; object-fit: cover; }
.avatar-placeholder { font-size: 1.5rem; color: var(--text-muted); }

.file-btn {
  display: inline-flex;
  align-items: center;
  padding: 10px 18px;
  border-radius: 10px;
  border: 1.5px solid var(--border-color);
  color: var(--text-secondary);
  font-size: 0.88rem;
  font-weight: 500;
  cursor: pointer;
  transition: 0.2s;
}
.file-btn:hover { border-color: var(--neon-blue); color: var(--neon-blue); }

.hidden-input { display: none; }

/* ── КНОПКИ ── */
.settings-actions {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
  margin-top: 8px;
}

.save-btn {
  padding: 12px 28px;
  border-radius: 12px;
  border: none;
  background: linear-gradient(135deg, var(--neon-blue), var(--neon-pink));
  color: #fff;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.2s, transform 0.2s;
}
.save-btn:hover:not(:disabled) { opacity: 0.88; transform: translateY(-1px); }
.save-btn:disabled { opacity: 0.4; cursor: not-allowed; }

.cancel-btn {
  padding: 11px 20px;
  border-radius: 12px;
  border: 1.5px solid var(--border-color);
  color: var(--text-secondary);
  font-size: 0.9rem;
  font-weight: 500;
  text-decoration: none;
  transition: 0.2s;
}
.cancel-btn:hover { border-color: var(--neon-blue); color: var(--neon-blue); }

/* ── АДАПТИВ ── */
@media (max-width: 600px) {
  .settings-card { padding: 20px 16px; }
  .settings-actions { flex-direction: column; }
  .save-btn, .cancel-btn { width: 100%; text-align: center; }
}
</style>