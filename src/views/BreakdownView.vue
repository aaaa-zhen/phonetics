<template>
  <div class="page">
    <div class="page-head">
      <h1>Word Breakdown</h1>
      <p>Type any English word to see its phonemes, syllables, and stress.</p>
    </div>

    <!-- Search -->
    <div class="search-box">
      <div class="search-input-wrap">
        <Search :size="16" :stroke-width="1.8" class="s-icon" />
        <input
          v-model="word"
          type="text"
          placeholder="e.g. phonetics"
          @keyup.enter="lookup"
          spellcheck="false"
          autocomplete="off"
        />
      </div>
      <button class="btn-primary" @click="lookup" :disabled="!word.trim() || loading">
        <Loader2 v-if="loading" :size="14" :stroke-width="2" class="spin" />
        <span>{{ loading ? 'Analyzing…' : 'Break down' }}</span>
      </button>
    </div>

    <div v-if="error" class="error-box">
      <AlertCircle :size="14" :stroke-width="2" />
      <span>{{ error }}</span>
    </div>

    <Transition name="fade">
      <div v-if="result" class="result-card">

        <!-- Word + IPA + listen -->
        <div class="result-head">
          <div>
            <div class="result-word">{{ result.word }}</div>
            <div class="result-ipa">{{ result.ipa }}</div>
          </div>
          <button class="btn-listen" @click="playWord">
            <Volume2 :size="14" :stroke-width="2" /> Listen
          </button>
        </div>

        <!-- Syllables -->
        <div class="result-block">
          <div class="block-label">Syllables & Stress</div>
          <div class="syllables">
            <div
              v-for="(syl, i) in result.syllables"
              :key="i"
              class="syl"
              :class="{
                'syl--primary':   result.stress[i] === 1,
                'syl--secondary': result.stress[i] === 2,
              }"
            >
              <span class="syl-text">{{ syl }}</span>
              <span v-if="result.stress[i] === 1"   class="syl-badge syl-badge--1">primary</span>
              <span v-else-if="result.stress[i] === 2" class="syl-badge syl-badge--2">2nd</span>
            </div>
          </div>
        </div>

        <!-- Sound mapping -->
        <div class="result-block last">
          <div class="block-label">Sound Mapping</div>
          <div class="segs">
            <button
              v-for="(seg, i) in result.segments"
              :key="i"
              class="seg"
              @click="play(seg.letters)"
            >
              <span class="seg-letters">{{ seg.letters }}</span>
              <span class="seg-arrow">→</span>
              <span class="seg-ipa">/{{ seg.ipa }}/</span>
              <span class="seg-name">{{ seg.sound }}</span>
              <Volume2 :size="12" :stroke-width="2" class="seg-play" />
            </button>
          </div>
        </div>

      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Search, Volume2, Loader2, AlertCircle } from 'lucide-vue-next'
import { useAudio } from '../composables/useAudio'
import { useApi } from '../composables/useApi'

const word   = ref('')
const result = ref(null)
const { play } = useAudio()
const { post, loading, error } = useApi()

async function lookup() {
  if (!word.value.trim()) return
  result.value = null
  try { result.value = await post('/api/phonetics', { word: word.value.trim() }) } catch {}
}

function playWord() {
  if (result.value) play(result.value.word)
}
</script>

<style scoped>
.page {
  max-width: 660px;
  margin: 0 auto;
  padding: 52px 28px 96px;
}

.page-head { margin-bottom: 36px; }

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

/* Search */
.search-box {
  display: flex;
  gap: 10px;
  margin-bottom: 24px;
}

.search-input-wrap {
  flex: 1;
  position: relative;
  display: flex;
  align-items: center;
}

.s-icon {
  position: absolute;
  left: 15px;
  color: var(--text-3);
  pointer-events: none;
}

.search-input-wrap input {
  width: 100%;
  padding: 12px 16px 12px 44px;
  border: 1px solid var(--border-2);
  border-radius: var(--r);
  background: var(--bg-1);
  color: var(--text);
  font-size: 15px;
  outline: none;
  transition: border-color .15s;
}
.search-input-wrap input:focus { border-color: var(--border-3); }
.search-input-wrap input::placeholder { color: var(--text-4); }

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 12px 22px;
  background: var(--accent);
  color: #000;
  font-size: 15px;
  font-weight: 700;
  border-radius: var(--r);
  white-space: nowrap;
  transition: background .15s;
  letter-spacing: -0.01em;
}
.btn-primary:hover { background: var(--accent-h); }
.btn-primary:disabled { opacity: .4; cursor: not-allowed; }

.spin { animation: spin .8s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* Error */
.error-box {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 13px 16px;
  border: 1px solid rgba(248,113,113,.25);
  border-radius: var(--r);
  background: var(--err-dim);
  color: var(--err);
  font-size: 14px;
  margin-bottom: 24px;
}

/* Result card */
.result-card {
  border: 1px solid var(--border-2);
  border-radius: var(--r-lg);
  overflow: hidden;
  background: var(--bg-1);
}

.result-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 24px 28px;
  border-bottom: 1px solid var(--border);
}

.result-word {
  font-size: 30px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text);
  margin-bottom: 4px;
}

.result-ipa {
  font-size: 16px;
  color: var(--text-3);
}

.btn-listen {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 16px;
  border: 1px solid var(--border-2);
  border-radius: 9px;
  font-size: 14px;
  color: var(--text-2);
  background: var(--bg-2);
  transition: all .15s;
  flex-shrink: 0;
}
.btn-listen:hover { border-color: var(--border-3); color: var(--text); }

/* Blocks */
.result-block {
  padding: 24px 28px;
  border-bottom: 1px solid var(--border);
}
.result-block.last { border-bottom: none; }

.block-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-3);
  margin-bottom: 16px;
}

/* Syllables */
.syllables {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.syl {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 14px 18px;
  border: 1px solid var(--border-2);
  border-radius: var(--r);
  background: var(--bg-2);
  min-width: 56px;
}

.syl-text {
  font-size: 19px;
  font-weight: 400;
  color: var(--text-2);
}

.syl-badge {
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.syl-badge--1 { color: var(--accent); }
.syl-badge--2 { color: var(--text-3); }

.syl--primary {
  border-color: rgba(255,153,0,.3);
  background: var(--accent-dim);
}
.syl--primary .syl-text {
  color: var(--text);
  font-weight: 600;
}

.syl--secondary {
  border-color: var(--border-2);
  background: var(--bg-3);
}
.syl--secondary .syl-text { color: var(--text); }

/* Segments */
.segs { display: flex; flex-direction: column; gap: 6px; }

.seg {
  display: grid;
  grid-template-columns: 52px 22px 56px 1fr auto;
  align-items: center;
  padding: 12px 16px;
  border: 1px solid var(--border);
  border-radius: 10px;
  text-align: left;
  background: var(--bg-2);
  transition: all .15s;
}
.seg:hover { background: var(--bg-3); border-color: var(--border-2); }

.seg-letters { font-size: 15px; font-weight: 600; color: var(--text); }
.seg-arrow   { font-size: 13px; color: var(--text-4); text-align: center; }
.seg-ipa     { font-size: 15px; font-weight: 500; color: var(--green); }
.seg-name    { font-size: 13px; color: var(--text-3); padding-left: 10px; }
.seg-play    { color: var(--text-4); transition: color .15s; }
.seg:hover .seg-play { color: var(--text-2); }

.fade-enter-active, .fade-leave-active { transition: opacity .2s; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

@media (max-width: 560px) {
  .page { padding: 32px 16px 64px; }
  .seg  { grid-template-columns: 44px 18px 48px 1fr auto; }
}
</style>
