import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'home' },
  { path: '/auth', name: 'auth' },
  { path: '/reservations', name: 'reservations' },
  { path: '/admin', name: 'admin' },
  { path: '/restaurants', name: 'restaurant-list' },
  { path: '/restaurants/:id', name: 'restaurant' },
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
})
