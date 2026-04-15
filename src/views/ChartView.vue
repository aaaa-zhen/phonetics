<template>
  <div class="page">
    <div class="layout">

      <!-- Chart area -->
      <div class="chart">
        <div class="page-head">
          <h1>44 Sounds of English</h1>
          <p>Click any sound to hear it and see how it's made.</p>
        </div>

        <div class="sections">
          <section v-for="section in sections" :key="section.label" class="section">
            <div class="section-head">
              <span class="dot" :style="{ background: section.color }"></span>
              <h2>{{ section.label }}</h2>
              <span class="count">{{ section.count }} sounds</span>
            </div>
            <PhonemeGroup
              v-for="group in section.groups"
              :key="group.label"
              :group="group"
              :selectedId="selected?.id"
              @select="onSelect"
            />
          </section>
        </div>
      </div>

      <!-- Sidebar -->
      <aside class="sidebar">
        <Transition name="panel" mode="out-in">
          <PhonemeDetail
            v-if="selected"
            :key="selected.id"
            :phoneme="selected"
            @close="selected = null"
          />
          <div v-else class="sidebar-empty">
            <MousePointerClick :size="20" :stroke-width="1.5" />
            <span>Select a sound</span>
          </div>
        </Transition>
      </aside>

    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { MousePointerClick } from 'lucide-vue-next'
import { consonantSubgroups, vowelSubgroups, diphthongSubgroups } from '../data/phonemes'
import PhonemeGroup from '../components/chart/PhonemeGroup.vue'
import PhonemeDetail from '../components/chart/PhonemeDetail.vue'

const selected = ref(null)

function onSelect(phoneme) {
  selected.value = selected.value?.id === phoneme.id ? null : phoneme
}

const sections = [
  { label: 'Consonants', count: 24, color: 'var(--green)', groups: consonantSubgroups },
  { label: 'Vowels',     count: 12, color: 'var(--blue)',  groups: vowelSubgroups },
  { label: 'Diphthongs', count: 8,  color: 'var(--purple)',groups: diphthongSubgroups },
]
</script>

<style scoped>
.page {
  padding: 44px 28px 80px;
  max-width: 1080px;
  margin: 0 auto;
  width: 100%;
}

.layout {
  display: grid;
  grid-template-columns: 1fr 308px;
  gap: 44px;
  align-items: start;
}

/* Header */
.page-head { margin-bottom: 40px; }

.page-head h1 {
  font-size: 26px;
  font-weight: 600;
  letter-spacing: -0.02em;
  margin-bottom: 6px;
  color: var(--text);
}

.page-head p {
  font-size: 14px;
  color: var(--text-3);
}

/* Sections */
.sections { display: flex; flex-direction: column; gap: 40px; }

.section-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.section-head h2 {
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
}

.count {
  font-size: 13px;
  color: var(--text-4);
}

/* Sidebar */
.sidebar {
  position: sticky;
  top: calc(var(--nav-h) + 24px);
}

.sidebar-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 52px 20px;
  border: 1px dashed var(--border-2);
  border-radius: var(--r-lg);
  color: var(--text-4);
  text-align: center;
}

.sidebar-empty span { font-size: 13px; }

/* Transition */
.panel-enter-active, .panel-leave-active { transition: opacity .18s ease; }
.panel-enter-from, .panel-leave-to { opacity: 0; }

@media (max-width: 800px) {
  .layout { grid-template-columns: 1fr; }
  .sidebar { position: static; order: -1; }
}

@media (max-width: 560px) {
  .page { padding: 28px 16px 60px; }
}
</style>
