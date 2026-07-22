import { createRouter, createWebHistory } from 'vue-router'
import LandingView from '../views/LandingView.vue'
import BlogView from '../views/BlogView.vue'
import PostView from '../views/PostView.vue'
import DashboardView from '../views/DashboardView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: LandingView },
    { path: '/blog', component: BlogView },
    { path: '/blog/:slug(.*)', component: PostView },
    { path: '/dashboard', component: DashboardView },
    { path: '/admin', component: () => import('../views/AdminView.vue') },
    { path: '/admin/:path(.*)', component: () => import('../views/AdminView.vue') },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
