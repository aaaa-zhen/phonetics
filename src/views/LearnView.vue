<template>
  <div class="learn-home">

    <div class="page-head">
      <div class="head-text">
        <h1>The Sounds of English</h1>
        <p>Master each sound before unlocking the next.</p>
      </div>
      <div class="head-stats">
        <div class="hstat">
          <span class="hstat-n">{{ masteredCount }}</span>
          <span class="hstat-l">mastered</span>
        </div>
        <div class="hstat-div"></div>
        <div class="hstat">
          <span class="hstat-n">44</span>
          <span class="hstat-l">total</span>
        </div>
        <div class="hstat-div"></div>
        <div class="hstat">
          <span class="hstat-n" :style="{ color: 'var(--accent)' }">{{ pct }}%</span>
          <span class="hstat-l">complete</span>
        </div>
      </div>
    </div>

    <!-- Overall progress bar -->
    <div class="overall-bar">
      <div class="overall-fill" :style="{ width: pct + '%' }"></div>
    </div>

    <!-- Sections -->
    <div v-for="section in sections" :key="section.label" class="section">
      <div class="section-head">
        <div class="section-head-left">
          <span class="section-label" :style="{ color: `var(--${section.color})` }">{{ section.label }}</span>
          <span class="section-desc">{{ section.desc }}</span>
        </div>
        <span class="section-count">{{ masteredInSection(section) }}/{{ section.phonemes.length }}</span>
      </div>

      <div class="group" v-for="group in section.groups" :key="group.label">
        <div class="group-head">
          <div class="group-label">{{ group.label }}</div>
          <div class="group-desc" v-if="group.desc">{{ group.desc }}</div>
        </div>
        <div class="phoneme-grid">
          <template v-for="p in group.phonemes" :key="p.id">
            <!-- Unlocked: clickable -->
            <RouterLink
              v-if="isUnlocked(p.id)"
              :to="`/learn/${encodeURIComponent(p.id)}`"
              class="phoneme-cell"
              :class="[
                `cell--${p.type}`,
                { 'cell--mastered': isMastered(p.id), 'cell--current': isCurrent(p.id) }
              ]"
            >
              <span class="cell-ipa">{{ p.ipa }}</span>
              <span class="cell-word">{{ p.exampleWord }}</span>
              <span class="cell-status" v-if="isMastered(p.id)">
                <Check :size="10" :stroke-width="3" />
              </span>
            </RouterLink>

            <!-- Locked: not clickable -->
            <div
              v-else
              class="phoneme-cell cell--locked"
            >
              <Lock :size="14" :stroke-width="1.8" class="lock-icon" />
              <span class="cell-word">{{ p.exampleWord }}</span>
            </div>
          </template>
        </div>
      </div>
    </div>

    <!-- Reset -->
    <div class="reset-row" v-if="masteredCount > 0">
      <button class="btn-reset" @click="confirmReset">Reset progress</button>
    </div>

  </div>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { Check, Lock } from 'lucide-vue-next'
import { phonemes, consonantSubgroups, vowelSubgroups, diphthongSubgroups } from '../data/phonemes'
import { useProgress } from '../composables/useProgress'

const { mastered, isMastered, reset } = useProgress()

// Fixed learning order (same as PhonemeView)
const learningOrder = [
  'ɪ','e','æ','ʌ','ʊ','ɒ','ə',
  'iː','ɑː','ɔː','ɜː','uː',
  'eɪ','aɪ','ɔɪ','aʊ','əʊ','ɪə','eə','ʊə',
  'p','b','t','d','k','ɡ',
  'f','v','θ','ð','s','z','ʃ','ʒ','h',
  'tʃ','dʒ',
  'm','n','ŋ',
  'l','r','w','j',
]

// The index of the first unmastered sound = current unlocked frontier
const unlockedUpTo = computed(() => {
  let i = 0
  while (i < learningOrder.length && isMastered(learningOrder[i])) i++
  return i // this index is unlocked (in progress), everything before is mastered
})

function isUnlocked(id) {
  const i = learningOrder.indexOf(id)
  return i <= unlockedUpTo.value
}

function isCurrent(id) {
  return learningOrder.indexOf(id) === unlockedUpTo.value && !isMastered(id)
}

const masteredCount = computed(() => mastered.value.size)
const pct = computed(() => Math.round(mastered.value.size / 44 * 100))

function phonemesForIds(ids) {
  return ids.map(id => phonemes.find(p => p.id === id)).filter(Boolean)
}

const sections = computed(() => [
  {
    label: 'Vowels',
    color: 'blue',
    desc: 'Pure voiced sounds made with an open mouth — no airflow obstruction. The shape of your mouth and lips determines which vowel you make.',
    phonemes: phonemesForIds(vowelSubgroups.flatMap(g => g.ids)),
    groups: vowelSubgroups.map(g => ({ label: g.label, phonemes: phonemesForIds(g.ids) })),
  },
  {
    label: 'Diphthongs',
    color: 'purple',
    desc: 'A vowel that glides from one mouth position to another within the same syllable — two sounds blended into one smooth movement.',
    phonemes: phonemesForIds(diphthongSubgroups.flatMap(g => g.ids)),
    groups: diphthongSubgroups.map(g => ({ label: g.label, phonemes: phonemesForIds(g.ids) })),
  },
  {
    label: 'Consonants',
    color: 'green',
    desc: 'Sounds made by partially or fully blocking airflow with your lips, tongue, or teeth. They shape the edges of syllables.',
    phonemes: phonemesForIds(consonantSubgroups.flatMap(g => g.ids)),
    groups: consonantSubgroups.map(g => ({ label: g.label, phonemes: phonemesForIds(g.ids), desc: g.description })),
  },
])

function masteredInSection(section) {
  return section.phonemes.filter(p => isMastered(p.id)).length
}

function confirmReset() {
  if (confirm('Reset all progress? This cannot be undone.')) reset()
}
</script>

<style scoped>
.learn-home {
  max-width: 960px;
  margin: 0 auto;
  padding: 52px 40px 100px;
}

/* Head */
.page-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}

.head-text h1 {
  font-size: 32px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--text);
  margin-bottom: 6px;
  line-height: 1.15;
}

.head-text p {
  font-size: 14px;
  color: var(--text-3);
  line-height: 1.5;
}

.head-stats {
  display: flex;
  align-items: center;
  gap: 24px;
  flex-shrink: 0;
}

.hstat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.hstat-n {
  font-size: 26px;
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1;
  color: var(--text);
}

.hstat-l {
  font-size: 10px;
  color: var(--text-3);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.hstat-div {
  width: 1px;
  height: 30px;
  background: var(--border-2);
}

/* Overall bar */
.overall-bar {
  width: 100%;
  height: 2px;
  background: var(--bg-3);
  border-radius: 2px;
  overflow: hidden;
  margin-bottom: 48px;
}

.overall-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 2px;
  transition: width .6s ease;
}

/* Sections */
.section {
  margin-bottom: 52px;
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 6px;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--border);
}

.section-head-left {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.section-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.section-desc {
  font-size: 13px;
  color: var(--text-3);
  line-height: 1.6;
  max-width: 560px;
}

.section-count {
  font-size: 12px;
  color: var(--text-4);
  white-space: nowrap;
  flex-shrink: 0;
  align-self: flex-start;
}

/* Groups */
.group {
  margin-bottom: 28px;
  margin-top: 20px;
}

.group-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 12px;
}

.group-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-4);
  white-space: nowrap;
}

.group-desc {
  font-size: 12px;
  color: var(--text-4);
  line-height: 1.4;
}

/* Phoneme grid */
.phoneme-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.phoneme-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 88px;
  height: 88px;
  border: 1px solid var(--border-2);
  border-radius: var(--r);
  background: var(--bg-1);
  position: relative;
  transition: all .15s;
  text-decoration: none;
  cursor: pointer;
}

.phoneme-cell:not(.cell--locked):hover {
  border-color: var(--border-3);
  background: var(--bg-2);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.3);
}

.cell--consonant .cell-ipa { color: var(--green); }
.cell--vowel     .cell-ipa { color: var(--blue); }
.cell--diphthong .cell-ipa { color: var(--purple); }

/* Current (next to study) — accent ring */
.cell--current {
  border-color: var(--accent) !important;
  box-shadow: 0 0 0 1px var(--accent);
}

/* Mastered */
.cell--mastered.cell--consonant { background: var(--green-dim);  border-color: rgba(74,222,128,0.2); }
.cell--mastered.cell--vowel     { background: var(--blue-dim);   border-color: rgba(96,165,250,0.2); }
.cell--mastered.cell--diphthong { background: var(--purple-dim); border-color: rgba(192,132,252,0.2); }

/* Locked */
.cell--locked {
  cursor: default;
  opacity: 0.22;
}

.lock-icon {
  color: var(--text-4);
}

.cell-ipa {
  font-size: 26px;
  font-weight: 400;
  line-height: 1;
  letter-spacing: -0.01em;
}

.cell-word {
  font-size: 10px;
  color: var(--text-3);
  line-height: 1;
  letter-spacing: 0.01em;
}

.cell-status {
  position: absolute;
  top: 6px;
  right: 6px;
  color: var(--ok);
  opacity: 0.7;
}

/* Reset */
.reset-row {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}

.btn-reset {
  font-size: 12px;
  color: var(--text-4);
  padding: 7px 16px;
  border: 1px solid var(--border);
  border-radius: var(--r-sm);
  transition: all .15s;
  letter-spacing: 0.01em;
}

.btn-reset:hover {
  color: var(--err);
  border-color: rgba(248,113,113,0.4);
  background: var(--err-dim);
}

/* Responsive */
@media (max-width: 680px) {
  .learn-home { padding: 32px 20px 80px; }
  .page-head { flex-direction: column; align-items: flex-start; gap: 20px; }
  .head-text h1 { font-size: 26px; }
  .phoneme-cell { width: 76px; height: 76px; }
  .cell-ipa { font-size: 22px; }
  .head-stats { gap: 18px; }
}
</style>
