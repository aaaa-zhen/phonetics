<template>
  <div class="page">
    <div class="page-head">
      <h1>Quiz</h1>
      <p>Test your knowledge of English sounds and spelling.</p>
    </div>

    <!-- Tabs -->
    <div class="tabs">
      <button
        v-for="tab in tabs"
        :key="tab.value"
        class="tab"
        :class="{ 'tab--on': store.quizType === tab.value }"
        @click="store.startQuiz(tab.value)"
      >
        <component :is="tab.icon" :size="13" :stroke-width="1.8" />
        {{ tab.label }}
      </button>
    </div>

    <!-- All-time stats bar -->
    <div class="stat-row" v-if="currentStats && currentStats.total > 0">
      <div class="stat-bar">
        <div class="stat-fill" :style="{ width: pct + '%' }"></div>
      </div>
      <span class="stat-text">{{ currentStats.correct }}/{{ currentStats.total }} all-time · {{ pct }}%</span>
    </div>

    <!-- Progress -->
    <div class="prog-row" v-if="store.questions.length && !store.isComplete">
      <div class="prog-bar">
        <div class="prog-fill" :style="{ width: store.progress + '%' }"></div>
      </div>
      <span class="prog-text">{{ store.currentIndex + 1 }} / {{ store.questions.length }}</span>
    </div>

    <!-- ── Complete ── -->
    <div v-if="store.isComplete" class="result-card">
      <div class="score-wrap">
        <span class="score-n">{{ store.score }}</span>
        <span class="score-d">/{{ store.questions.length }}</span>
      </div>
      <p class="score-label">
        {{ store.score === store.questions.length ? 'Perfect score!' :
           store.score >= store.questions.length * 0.7 ? 'Well done.' : 'Keep practicing.' }}
      </p>
      <p class="score-pct">{{ Math.round(store.score / store.questions.length * 100) }}% correct</p>
      <button class="btn-ghost" @click="store.restart()">
        <RotateCcw :size="13" :stroke-width="2.2" /> Try again
      </button>
    </div>

    <!-- ── Question ── -->
    <div v-else-if="store.currentQuestion" class="q-card">
      <p class="q-text">{{ store.currentQuestion.prompt }}</p>

      <button v-if="store.currentQuestion.audio" class="btn-listen" @click="playAudio">
        <Volume2 :size="14" :stroke-width="2" /> Listen
      </button>

      <div class="options">
        <button
          v-for="(opt, i) in store.currentQuestion.options"
          :key="i"
          class="opt"
          :class="{
            'opt--correct': store.answered && i === store.currentQuestion.correctIndex,
            'opt--wrong':   store.answered && store.selectedAnswer === i && i !== store.currentQuestion.correctIndex,
          }"
          :disabled="store.answered"
          @click="store.answer(i)"
        >
          <span class="opt-key" :class="{
            'opt-key--correct': store.answered && i === store.currentQuestion.correctIndex,
            'opt-key--wrong':   store.answered && store.selectedAnswer === i && i !== store.currentQuestion.correctIndex,
          }">{{ 'ABCD'[i] }}</span>
          <span class="opt-text">{{ opt }}</span>
          <Check v-if="store.answered && i === store.currentQuestion.correctIndex"
            :size="14" :stroke-width="2.5" class="opt-icon opt-icon--ok" />
          <X v-if="store.answered && store.selectedAnswer === i && i !== store.currentQuestion.correctIndex"
            :size="14" :stroke-width="2.5" class="opt-icon opt-icon--err" />
        </button>
      </div>

      <!-- Feedback bar -->
      <div v-if="store.answered" class="feedback">
        <div class="fb-msg">
          <template v-if="store.selectedAnswer === store.currentQuestion.correctIndex">
            <Check :size="14" :stroke-width="2.5" style="color:var(--ok)" />
            <span style="color:var(--ok)">Correct</span>
          </template>
          <template v-else>
            <X :size="14" :stroke-width="2.5" style="color:var(--err)" />
            <span class="fb-wrong">Answer: <strong>{{ store.currentQuestion.options[store.currentQuestion.correctIndex] }}</strong></span>
          </template>
        </div>
        <button class="btn-primary" @click="store.next()">
          {{ store.currentIndex + 1 >= store.questions.length ? 'See results' : 'Next' }}
          <ArrowRight :size="14" :stroke-width="2.2" />
        </button>
      </div>
    </div>

    <!-- Empty -->
    <div v-else class="empty">Select a quiz type above to begin.</div>

    <!-- Keyboard hint -->
    <div class="kb-hint" v-if="store.currentQuestion && !store.isComplete">
      <template v-if="!store.answered">
        <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><kbd>4</kbd> choose
        <template v-if="store.currentQuestion.audio"> &nbsp;·&nbsp; <kbd>Space</kbd> listen</template>
      </template>
      <template v-else>
        <kbd>Enter</kbd> next
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted } from 'vue'
import { Volume2, ArrowRight, RotateCcw, Check, X, Ear, BookOpen, Keyboard } from 'lucide-vue-next'
import { useQuizStore } from '../stores/quiz'
import { useAudio } from '../composables/useAudio'

const store = useQuizStore()
const { play } = useAudio()

const tabs = [
  { value: 'sound-spelling', label: 'Sound → Spelling', icon: Ear },
  { value: 'word-ipa',       label: 'Word → IPA',       icon: BookOpen },
  { value: 'ipa-word',       label: 'IPA → Word',       icon: Keyboard },
]

const currentStats = computed(() => store.stats[store.quizType])
const pct = computed(() => {
  const s = currentStats.value
  return s ? Math.round(s.correct / s.total * 100) : 0
})

function playAudio() {
  if (store.currentQuestion?.audio) play(store.currentQuestion.audio)
}

function onKey(e) {
  if (['INPUT','TEXTAREA'].includes(e.target.tagName)) return
  const q = store.currentQuestion
  if (!q) return
  if (!store.answered) {
    if (e.key === '1') store.answer(0)
    else if (e.key === '2') store.answer(1)
    else if (e.key === '3') store.answer(2)
    else if (e.key === '4') store.answer(3)
    else if (e.key === ' ' && q.audio) { e.preventDefault(); playAudio() }
  } else {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); store.next() }
  }
}

onMounted(() => {
  store.startQuiz('sound-spelling')
  document.addEventListener('keydown', onKey)
})
onUnmounted(() => document.removeEventListener('keydown', onKey))
</script>

<style scoped>
.page {
  max-width: 600px;
  margin: 0 auto;
  padding: 52px 28px 96px;
}

.page-head { margin-bottom: 32px; }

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

/* Tabs */
.tabs {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--bg-1);
  border: 1px solid var(--border-2);
  border-radius: var(--r);
  margin-bottom: 24px;
}

.tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 8px;
  font-size: 13px;
  font-weight: 400;
  color: var(--text-3);
  border-radius: 10px;
  transition: all .15s;
  white-space: nowrap;
}
.tab:hover { color: var(--text-2); }
.tab--on   { background: var(--bg-3); color: var(--text); font-weight: 600; }

/* Stats bar */
.stat-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}
.stat-bar {
  flex: 1; height: 3px; background: var(--bg-3); border-radius: 2px; overflow: hidden;
}
.stat-fill {
  height: 100%; background: var(--ok); border-radius: 2px; transition: width .4s;
}
.stat-text { font-size: 12px; color: var(--text-3); white-space: nowrap; }

/* Progress */
.prog-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
}
.prog-bar {
  flex: 1; height: 3px; background: var(--bg-3); border-radius: 2px; overflow: hidden;
}
.prog-fill {
  height: 100%; background: var(--accent); border-radius: 2px; transition: width .3s;
}
.prog-text { font-size: 12px; color: var(--text-3); white-space: nowrap; }

/* Complete card */
.result-card {
  background: var(--bg-1);
  border: 1px solid var(--border-2);
  border-radius: var(--r-xl);
  padding: 56px 32px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.score-wrap {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-bottom: 4px;
}
.score-n {
  font-size: 72px;
  font-weight: 700;
  letter-spacing: -0.04em;
  color: var(--text);
  line-height: 1;
}
.score-d { font-size: 28px; color: var(--text-3); }
.score-label { font-size: 20px; font-weight: 600; color: var(--text); }
.score-pct   { font-size: 14px; color: var(--text-3); margin-bottom: 8px; }

/* Question card */
.q-card {
  background: var(--bg-1);
  border: 1px solid var(--border-2);
  border-radius: var(--r-lg);
  overflow: hidden;
}

.q-text {
  font-size: 19px;
  font-weight: 400;
  line-height: 1.55;
  color: var(--text);
  padding: 28px 28px 0;
}

.btn-listen {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 18px 28px;
  padding: 9px 16px;
  border: 1px solid var(--border-2);
  border-radius: 9px;
  font-size: 14px;
  color: var(--text-2);
  background: var(--bg-2);
  transition: all .15s;
}
.btn-listen:hover { border-color: var(--border-3); color: var(--text); }

/* Options */
.options {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 0 18px 18px;
}

.opt {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-radius: 11px;
  background: var(--bg-2);
  text-align: left;
  transition: all .15s;
  cursor: pointer;
}
.opt:hover:not(:disabled) { border-color: var(--border-2); background: var(--bg-3); }
.opt:disabled { cursor: default; }

.opt--correct { border-color: rgba(74,222,128,.35) !important; background: var(--ok-dim) !important; }
.opt--wrong   { border-color: rgba(248,113,113,.35) !important; background: var(--err-dim) !important; }

.opt-key {
  width: 28px; height: 28px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 7px;
  border: 1px solid var(--border-2);
  background: var(--bg-3);
  font-size: 11px; font-weight: 700;
  color: var(--text-3);
  flex-shrink: 0;
  transition: all .15s;
}
.opt-key--correct { background: var(--ok-dim);  border-color: rgba(74,222,128,.35);  color: var(--ok); }
.opt-key--wrong   { background: var(--err-dim); border-color: rgba(248,113,113,.35); color: var(--err); }

.opt-text { flex: 1; font-size: 16px; color: var(--text); }

.opt-icon { margin-left: auto; flex-shrink: 0; }
.opt-icon--ok  { color: var(--ok); }
.opt-icon--err { color: var(--err); }

/* Feedback bar */
.feedback {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 18px;
  border-top: 1px solid var(--border);
  background: var(--bg-1);
}

.fb-msg {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 14px;
}
.fb-wrong { color: var(--text-2); }
.fb-wrong strong { color: var(--text); }

/* Buttons */
.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 20px;
  background: var(--accent);
  color: #000;
  font-size: 14px;
  font-weight: 700;
  border-radius: var(--r);
  transition: background .15s;
  letter-spacing: -0.01em;
}
.btn-primary:hover { background: var(--accent-h); }

.btn-ghost {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 20px;
  border: 1px solid var(--border-2);
  border-radius: var(--r);
  font-size: 14px;
  color: var(--text-2);
  transition: all .15s;
}
.btn-ghost:hover { border-color: var(--border-3); background: var(--bg-2); color: var(--text); }

/* Empty */
.empty {
  padding: 64px 28px;
  text-align: center;
  color: var(--text-3);
  font-size: 15px;
}

/* Keyboard hint */
.kb-hint {
  margin-top: 18px;
  text-align: center;
  font-size: 12px;
  color: var(--text-4);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  flex-wrap: wrap;
}

kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 7px;
  background: var(--bg-2);
  border: 1px solid var(--border-2);
  border-radius: 5px;
  font-family: var(--font);
  font-size: 11px;
  color: var(--text-3);
}

@media (max-width: 560px) {
  .page { padding: 32px 16px 64px; }
  .tabs { flex-wrap: wrap; }
}
</style>
