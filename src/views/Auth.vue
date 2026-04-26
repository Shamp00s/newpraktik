<script setup>
import { ref } from 'vue';
import { auth, db } from '../firebase.js';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { useRouter } from 'vue-router';

const router = useRouter();
const email    = ref('');
const password = ref('');
const username = ref('');
const isLogin  = ref(true);
const error    = ref('');
const successMsg = ref('');
const isLoading  = ref(false);

const handleAuth = async () => {
  error.value = '';
  successMsg.value = '';
  isLoading.value = true;

  try {
    if (isLogin.value) {
      await signInWithEmailAndPassword(auth, email.value, password.value);
      successMsg.value = 'С возвращением!';
    } else {
      const { user } = await createUserWithEmailAndPassword(auth, email.value, password.value);
      await updateProfile(user, { displayName: username.value });
      await setDoc(doc(db, 'users', user.uid), {
        name:      username.value,
        email:     email.value,
        uid:       user.uid,
        photo:     '',
        xp:        0,
        createdAt: new Date()
      });
      successMsg.value = 'Аккаунт создан! Добро пожаловать...';
    }

    setTimeout(() => router.push('/'), 1500);
  } catch (e) {
    const messages = {
      'auth/user-not-found':   'Пользователь не найден',
      'auth/wrong-password':   'Неверный пароль',
      'auth/email-already-in-use': 'Email уже используется',
      'auth/weak-password':    'Пароль должен быть не менее 6 символов',
      'auth/invalid-email':    'Некорректный email',
    };
    error.value = messages[e.code] || 'Ошибка: ' + e.message;
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="auth-page">
    <div class="container">
      <div class="auth-card">

        <!-- Логотип -->
        <div class="auth-logo">
          <div class="auth-logo-text">Skill<span>Swap</span></div>
          <p class="auth-logo-sub">Платформа обмена навыками</p>
        </div>

        <!-- Заголовок -->
        <h1 class="auth-title">{{ isLogin ? 'Вход в аккаунт' : 'Регистрация' }}</h1>

        <!-- Форма -->
        <form class="auth-form" @submit.prevent="handleAuth">

          <div v-if="!isLogin">
            <label class="field-label">Ваше имя</label>
            <input
              v-model="username"
              type="text"
              class="auth-input"
              placeholder="Иван Иванов"
              required
            >
          </div>

          <div>
            <label class="field-label">Email</label>
            <input
              v-model="email"
              type="email"
              class="auth-input"
              placeholder="example@mail.com"
              required
            >
          </div>

          <div>
            <label class="field-label">Пароль</label>
            <input
              v-model="password"
              type="password"
              class="auth-input"
              placeholder="Минимум 6 символов"
              required
            >
          </div>

          <!-- Сообщения -->
          <div v-if="error" class="auth-message auth-message--error">{{ error }}</div>
          <div v-if="successMsg" class="auth-message auth-message--success">{{ successMsg }}</div>

          <button type="submit" class="auth-btn" :disabled="isLoading">
            {{ isLoading ? 'Загрузка...' : (isLogin ? 'Войти' : 'Создать аккаунт') }}
          </button>
        </form>

        <!-- Переключатель -->
        <button class="auth-switch" @click="isLogin = !isLogin; error = ''; successMsg = ''">
          {{ isLogin ? 'Нет аккаунта? ' : 'Уже есть аккаунт? ' }}
          <span>{{ isLogin ? 'Зарегистрироваться' : 'Войти' }}</span>
        </button>

      </div>
    </div>
  </div>
</template>

<style scoped>
@import "/src/css/auth.css";
</style>