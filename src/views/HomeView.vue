<template>
  <div class="home">
    <div class="hero">
      <h1>The Sounds<br/>of English</h1>
      <p>26 letters · 44 sounds · master them all</p>
    </div>

    <div class="card-grid">
      <!-- featured -->
      <RouterLink to="/learn" class="card card--featured">
        <div class="card-icon-wrap" style="color:var(--accent); background:var(--accent-dim)">
          <Play :size="22" :stroke-width="1.8" />
        </div>
        <div class="card-body">
          <h2>Start Learning</h2>
          <p>44 guided lessons with BBC video, mouth tips, and audio examples.</p>
          <div class="card-progress" v-if="masteredCount > 0">
            <div class="cp-bar"><div class="cp-fill" :style="{ width: pct + '%' }"></div></div>
            <span class="cp-text">{{ masteredCount }}/44 mastered</span>
          </div>
        </div>
        <ArrowRight :size="17" class="arrow" />
      </RouterLink>

      <!-- secondary row -->
      <RouterLink to="/chart" class="card">
        <div class="card-icon-wrap" style="color:var(--green); background:var(--green-dim)">
          <LayoutGrid :size="20" :stroke-width="1.8" />
        </div>
        <div class="card-body">
          <h2>Chart</h2>
          <p>All 44 phonemes at a glance. Tap any to hear it.</p>
        </div>
      </RouterLink>

      <RouterLink to="/breakdown" class="card">
        <div class="card-icon-wrap" style="color:var(--blue); background:var(--blue-dim)">
          <Search :size="20" :stroke-width="1.8" />
        </div>
        <div class="card-body">
          <h2>Breakdown</h2>
          <p>Type any word — see IPA, syllables, and stress.</p>
        </div>
      </RouterLink>

      <RouterLink to="/quiz" class="card">
        <div class="card-icon-wrap" style="color:var(--purple); background:var(--purple-dim)">
          <PenLine :size="20" :stroke-width="1.8" />
        </div>
        <div class="card-body">
          <h2>Quiz</h2>
          <p>Sound → spelling · Word → IPA · IPA → word.</p>
        </div>
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Play, LayoutGrid, Search, PenLine, ArrowRight } from 'lucide-vue-next'
import { useProgress } from '../composables/useProgress'

const { mastered } = useProgress()
const masteredCount = computed(() => mastered.value.size)
const pct = computed(() => Math.round(mastered.value.size / 44 * 100))
</script>

<style scoped>
.home {
  max-width: 680px;
  margin: 0 auto;
  padding: 80px 28px 100px;
}

.hero {
  margin-bottom: 52px;
}

.hero h1 {
  font-size: 46px;
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.08;
  margin-bottom: 14px;
  color: var(--text);
}

.hero p {
  font-size: 17px;
  color: var(--text-3);
  letter-spacing: 0.03em;
}

/* Grid */
.card-grid {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.card {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 22px 24px;
  background: var(--bg-1);
  border: 1px solid var(--border-2);
  border-radius: var(--r-lg);
  transition: background .15s, border-color .15s;
}

.card:hover {
  background: var(--bg-2);
  border-color: var(--border-3);
}

.card--featured {
  padding: 26px 28px;
  margin-bottom: 2px;
}

.card--featured .card-body h2 { font-size: 18px; }

.card-icon-wrap {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-body {
  flex: 1;
  min-width: 0;
}

.card-body h2 {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text);
  margin-bottom: 4px;
}

.card-body p {
  font-size: 14px;
  color: var(--text-3);
  line-height: 1.5;
}

.card-progress {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}

.cp-bar {
  flex: 1;
  height: 3px;
  background: var(--bg-3);
  border-radius: 2px;
  overflow: hidden;
  max-width: 120px;
}

.cp-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 2px;
  transition: width .4s;
}

.cp-text {
  font-size: 11px;
  color: var(--text-3);
  white-space: nowrap;
}

.arrow {
  color: var(--text-4);
  flex-shrink: 0;
  margin-left: 4px;
}

.card:hover .arrow { color: var(--text-2); }

@media (max-width: 560px) {
  .hero h1 { font-size: 32px; }
  .home { padding: 52px 20px 80px; }
}
</style>
