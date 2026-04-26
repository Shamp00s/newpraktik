<script setup>
import { ref } from 'vue';

const messages = ref([]);

const show = (text, type = 'success') => {
  const id = Date.now();
  messages.value.push({ id, text, type });
  setTimeout(() => {
    messages.value = messages.value.filter(m => m.id !== id);
  }, 3000);
};

defineExpose({ show });
</script>

<template>
  <div class="toast-container">
    <transition-group name="toast">
      <div v-for="msg in messages" :key="msg.id" :class="['toast', msg.type]">
        {{ msg.text }}
      </div>
    </transition-group>
  </div>
</template>

<style scoped>
.toast-container { position: fixed; top: 80px; right: 20px; z-index: 9999; display: flex; flex-direction: column; gap: 10px; }
.toast { padding: 12px 24px; border-radius: 4px; color: white; font-weight: bold; font-size: 13px; border-left: 4px solid #fff; box-shadow: 0 5px 15px rgba(0,0,0,0.5); min-width: 200px; }
.success { background: #00ff88; color: #000; border-color: #009d54; }
.error { background: #ff007f; border-color: #b30059; }
.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from, .toast-leave-to { transform: translateX(50px); opacity: 0; }
</style>