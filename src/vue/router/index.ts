import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import DeviceView from '../views/DeviceView.vue'
import ShareView from '../views/ShareView.vue'
import OnboardingView from '../views/OnboardingView.vue'
import ProfileView from '../views/ProfileView.vue'
import AdminView from '../views/AdminView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: LoginView },
    { path: '/onboarding', component: OnboardingView },
    { path: '/dashboard', component: DashboardView },
    { path: '/devices/:id', component: DeviceView },
    { path: '/profile', component: ProfileView },
    { path: '/share/:token', component: ShareView },
    { path: '/admin', component: AdminView },
    { path: '/:path(.*)', redirect: '/' },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
