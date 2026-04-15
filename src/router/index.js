import { createRouter, createWebHistory } from 'vue-router'
import LearnView from '../views/LearnView.vue'
import PhonemeView from '../views/PhonemeView.vue'

const routes = [
  { path: '/',          redirect: '/learn' },
  { path: '/learn',     name: 'learn',   component: LearnView },
  { path: '/learn/:id', name: 'phoneme', component: PhonemeView },
]

export default createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})
