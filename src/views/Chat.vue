<script setup>
import { ref, onMounted, nextTick } from 'vue'; // Проверь эту строку!
import { useRoute, useRouter } from 'vue-router';
import { db, auth } from '../firebase.js';
import { onAuthStateChanged } from 'firebase/auth';
import { 
collection, addDoc, query, where, orderBy, 
  onSnapshot,
  doc, getDoc, setDoc, serverTimestamp 
} from 'firebase/firestore';
const route = useRoute();
const router = useRouter();
const chatId = route.params.id; 

const messages = ref([]);
const newMessage = ref('');
const messagesEnd = ref(null);
const currentUser = ref(null);
const interlocutorName = ref('Собеседник');
const isLoading = ref(true);

import { onUnmounted } from 'vue'; // Добавьте onUnmounted

onMounted(() => {
  onAuthStateChanged(auth, (user) => {
    if (user) {
      currentUser.value = user;
      loadInterlocutorInfo(user.uid);
      subscribeToMessages(); // Включаем живое обновление
    } else {
      router.push('/auth');
    }
  });
});

// Отписываемся при уходе со страницы
onUnmounted(() => {
  if (unsubscribe) unsubscribe();
});

// Функция для разового получения сообщений (без прослушивания обновлений)
// Переменная для хранения функции отписки
let unsubscribe = null;

const subscribeToMessages = () => {
  isLoading.value = true;
  
  const q = query(
    collection(db, 'messages'),
    where('chatId', '==', chatId),
    orderBy('createdAt', 'asc')
  );

  // onSnapshot создает "живое" соединение
  unsubscribe = onSnapshot(q, (snapshot) => {
    messages.value = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    isLoading.value = false;
    scrollToBottom(); // Прокрутка вниз при каждом новом сообщении
  }, (error) => {
    console.error("Ошибка прослушивания:", error);
    isLoading.value = false;
  });
};

const loadInterlocutorInfo = async (myUid) => {
  const ids = chatId.split('_');
  const interlocutorId = ids.find(id => id !== myUid);
  if (interlocutorId) {
    const userSnap = await getDoc(doc(db, 'users', interlocutorId));
    if (userSnap.exists()) {
      interlocutorName.value = userSnap.data().name || userSnap.data().displayName || 'Мастер';
    }
  }
};

const sendMessage = async () => {
  if (!newMessage.value.trim()) return;

  const textToSend = newMessage.value;
  const myId = currentUser.value.uid;
  const myName = currentUser.value.displayName || 'Пользователь';
  
  // Очищаем поле ввода. 
  // Новое сообщение НЕ появится в списке до тех пор, пока страница не будет обновлена.
  newMessage.value = ''; 

  try {
    // 1. Отправляем в базу
    await addDoc(collection(db, 'messages'), {
      chatId: chatId,
      senderId: myId,
      text: textToSend,
      createdAt: serverTimestamp()
    });

    // 2. Обновляем метаданные чата
    const ids = chatId.split('_');
    await setDoc(doc(db, 'chats', chatId), {
      users: ids,
      lastMessage: textToSend,
      lastUpdate: serverTimestamp(),
      [`name_${myId}`]: myName
    }, { merge: true });

    console.log("Сообщение отправлено. Обновите страницу, чтобы увидеть его.");

  } catch (e) {
    console.error("Ошибка при отправке:", e);
    alert("Ошибка отправки.");
  }
};

const scrollToBottom = () => {
  nextTick(() => {
    messagesEnd.value?.scrollIntoView({ behavior: 'smooth' });
  });
};


const changeTheme = (theme) => {
  currentTheme.value = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('user-theme', theme);
};

</script>

<template>
  <div class="profile-page chat-layout">

    <main class="container chat-main">
      <div class="chat-header">
        <h2>Чат с: <span>{{ interlocutorName }}</span></h2>
      </div>

      <div class="chat-container">
        <div class="messages-list">
          <div v-if="isLoading" class="chat-loader">Загрузка сообщений...</div>
          
          <div v-for="msg in messages" :key="msg.id" 
               :class="['message-wrapper', { 'my-msg': msg.senderId === currentUser?.uid }]">
            <div class="bubble">
              {{ msg.text }}
            </div>
          </div>
          
          <div v-if="!isLoading && messages.length === 0" class="empty-chat">
            Здесь пока нет сообщений. Напишите первым!
          </div>
          
          <div ref="messagesEnd"></div>
        </div>

        <form @submit.prevent="sendMessage" class="chat-input-area">
          <input v-model="newMessage" placeholder="Введите сообщение..." class="cyber-input" />
          <button type="submit" class="send-btn" :disabled="!newMessage.trim()">⚡</button>
        </form>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import "/src/css/profile.css";
@import "/src/css/chat.css";
/* Настройки тем внутри компонента */
:global([data-theme="light"]) {
  --bg-chat-container: #ffffff;
  --bg-bubble-my: #007bff;   /* Синий для моих сообщений */
  --text-bubble-my: #ffffff;
  --bg-bubble-other: #f0f0f0; /* Серый для чужих */
  --text-bubble-other: #1a1a1a;
  --input-bg: #f9f9f9;
}

:global([data-theme="dark"]) {
  --bg-chat-container: rgba(0, 0, 0, 0.5);
  --bg-bubble-my: #ff007f;   /* Розовый неон для моих */
  --text-bubble-my: #ffffff;
  --bg-bubble-other: #1e1e30; /* Темный для чужих */
  --text-bubble-other: #ffffff;
  --input-bg: #000000;
}

.chat-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    background: var(--bg-chat-container); /* Используем переменную */
    border: 1px solid var(--neon-blue);
    border-radius: 8px;
    overflow: hidden;
}

.message-wrapper {
    display: flex;
    width: 100%;
    margin-bottom: 10px;
}

/* Базовый стиль пузыря */
.bubble {
    max-width: 75%;
    padding: 10px 15px;
    border-radius: 18px;
    font-size: 0.95rem;
    position: relative;
    /* По умолчанию — стиль чужого сообщения */
    background-color: var(--bg-bubble-other);
    color: var(--text-bubble-other);
    border: 1px solid var(--border-color);
}

/* Стиль МОЕГО сообщения */
.my-msg {
    justify-content: flex-end;
}

.my-msg .bubble {
    background-color: var(--bg-bubble-my);
    color: var(--text-bubble-my);
    border: 1px solid transparent;
    border-bottom-right-radius: 4px; /* Красивый уголок */
}

.chat-input-area {
    display: flex;
    padding: 15px;
    gap: 10px;
    background: var(--bg-card); /* Берем из глобального profile.css */
    border-top: 1px solid var(--border-color);
}

.cyber-input {
    flex: 1;
    background: var(--input-bg);
    border: 1px solid var(--border-color);
    color: var(--text-main);
    padding: 12px;
    border-radius: 8px;
}
</style>