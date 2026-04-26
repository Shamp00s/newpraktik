import { createRouter, createWebHistory } from 'vue-router';

// Ленивая загрузка — каждая страница грузится только когда нужна
const routes = [
  {
    path: '/',
    component: () => import('../views/Main.vue')
  },
  {
    path: '/auth',
    component: () => import('../views/Auth.vue')
  },
  {
    path: '/profile',
    component: () => import('../views/Profile.vue')
  },
  {
    path: '/settings',
    component: () => import('../views/Settings.vue')
  },
  {
    path: '/users',
    component: () => import('../views/Users.vue')
  },
  {
    path: '/user/:id',
    component: () => import('../views/UserProfile.vue')
  },
  {
    path: '/skill/:id',
    component: () => import('../views/SkillDetail.vue')
  },
  {
    path: '/chats',
    component: () => import('../views/ChatsList.vue')
  },
  {
    path: '/chat/:id',
    component: () => import('../views/Chat.vue')
  },

  // ── ОБЯЗАТЕЛЬНЫЕ ПО ТЗ ─────────────────────
  {
    path: '/about',
    component: () => import('../views/AboutView.vue')
  },
  {
    // ВАЖНО: этот маршрут должен быть ПОСЛЕДНИМ
    // Перехватывает любой несуществующий URL
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFoundView.vue')
  },
  {
    path: '/leader',
    component: () => import('../views/LeaderBoard.vue')
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  // Прокрутка наверх при переходе между страницами
  scrollBehavior() {
    return { top: 0, behavior: 'smooth' };
  }
});

export default router;