<script setup>
defineProps({ show: { type: Boolean, default: false } });
</script>
 
<template>
  <transition name="loader-fade">
    <div v-if="show" class="loader-overlay">
      <div class="loader-box">
        <div class="spinner"></div>
        <p class="loader-text">Загрузка...</p>
      </div>
    </div>
  </transition>
</template>
 
<style scoped>
.loader-overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(4px);
}
[data-theme="dark"] .loader-overlay { background: rgba(10, 10, 20, 0.7); }
[data-theme="light"] .loader-overlay { background: rgba(244, 244, 248, 0.7); }
 
.loader-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 32px 48px;
  border-radius: 20px;
  border: 1px solid var(--border-color, #2a2a3e);
}
[data-theme="dark"] .loader-box { background: #13131f; }
[data-theme="light"] .loader-box { background: #ffffff; box-shadow: 0 8px 32px rgba(0,0,0,0.08); }
 
.spinner {
  width: 40px; height: 40px;
  border-radius: 50%;
  border: 3px solid var(--border-color, #2a2a3e);
  border-top-color: #6366f1;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
 
.loader-text { font-size: 0.9rem; margin: 0; }
[data-theme="dark"] .loader-text { color: #7777aa; }
[data-theme="light"] .loader-text { color: #888899; }
 
.loader-fade-enter-active, .loader-fade-leave-active { transition: opacity 0.2s; }
.loader-fade-enter-from, .loader-fade-leave-to { opacity: 0; }
</style>