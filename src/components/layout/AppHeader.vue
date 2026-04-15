<template>
  <header class="header">
    <div class="header-inner">
      <a href="#top" class="logo" @click.prevent="scrollTo('top')">Phonetics</a>
      <nav class="nav">
        <a
          v-for="item in navItems"
          :key="item.id"
          :href="'#' + item.id"
          class="nav-item"
          :class="{ 'nav-item--active': activeSection === item.id }"
          @click.prevent="scrollTo(item.id)"
        >{{ item.label }}</a>
      </nav>
    </div>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const navItems = [
  { id: 'intro', label: 'Introduction' },
  { id: 'chart', label: 'Sounds' },
  { id: 'breakdown', label: 'Breakdown' },
  { id: 'quiz', label: 'Quiz' },
]

const activeSection = ref('intro')

function scrollTo(id) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth' })
}

function onScroll() {
  const sections = navItems.map(item => ({
    id: item.id,
    el: document.getElementById(item.id)
  })).filter(s => s.el)

  const scrollY = window.scrollY + 100

  for (let i = sections.length - 1; i >= 0; i--) {
    if (sections[i].el.offsetTop <= scrollY) {
      activeSection.value = sections[i].id
      return
    }
  }
  activeSection.value = 'intro'
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<style scoped>
.header {
  border-bottom: 1px solid #222;
  background: rgba(0, 0, 0, 0.85);
  backdrop-filter: blur(12px);
  position: sticky;
  top: 0;
  z-index: 100;
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 40px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.logo {
  font-size: 22px;
  font-weight: 400;
  color: #fff;
  letter-spacing: 0.01em;
}

.nav {
  display: flex;
  gap: 48px;
}

.nav-item {
  font-size: 18px;
  font-weight: 400;
  color: #b3b3b3;
  transition: color 0.2s;
}

.nav-item:hover {
  color: #fff;
  text-decoration: underline;
}

.nav-item--active {
  color: #fff;
}

@media (max-width: 700px) {
  .header-inner {
    padding: 0 20px;
  }
  .nav {
    gap: 24px;
  }
  .nav-item {
    font-size: 15px;
  }
}
</style>
