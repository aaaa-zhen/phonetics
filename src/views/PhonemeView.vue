<template>
  <div class="phoneme-page">

    <!-- Top bar: back + progress breadcrumb -->
    <div class="top-bar">
      <RouterLink to="/learn" class="back-link">
        <ArrowLeft :size="15" :stroke-width="2.2" />
        All sounds
      </RouterLink>
      <div class="breadcrumb">
        <span class="bc-pos">{{ posInOrder }} / {{ learningOrder.length }}</span>
        <div class="bc-nav">
          <RouterLink v-if="prevPhoneme" :to="`/learn/${encodeURIComponent(prevPhoneme.id)}`" class="bc-btn" title="Previous">
            <ChevronLeft :size="15" :stroke-width="2.2" />
          </RouterLink>
          <RouterLink v-if="nextPhoneme" :to="`/learn/${encodeURIComponent(nextPhoneme.id)}`" class="bc-btn" title="Next">
            <ChevronRight :size="15" :stroke-width="2.2" />
          </RouterLink>
        </div>
      </div>
    </div>

    <!-- Not found -->
    <div v-if="!phoneme" class="not-found">
      <p>Sound not found.</p>
      <RouterLink to="/learn" class="btn-primary">Back to all sounds</RouterLink>
    </div>

    <template v-else>

      <!-- ── PHASE: LEARN ── -->
      <div v-if="phase === 'learn'" class="phase-learn">

        <!-- Two-column layout -->
        <div class="learn-grid">

          <!-- Left: video + transcript -->
          <div class="learn-left">
            <div class="card-section">
              <div class="card-section-label">BBC Pronunciation Tips</div>
              <div class="video-transcript-row">
                <VideoPlayer
                  v-if="videoPath"
                  ref="playerRef"
                  :key="videoPath"
                  :src="videoPath"
                  @timeupdate="onTime"
                />
                <div v-else class="no-video">No video available for this sound.</div>

                <!-- Transcript column -->
                <div v-if="transcriptLines.length" class="transcript-col" ref="transcriptColRef">
                  <div class="tc-lines">
                    <div
                      v-for="(line, i) in transcriptLines"
                      :key="i"
                      class="tc-line"
                      :class="{ 'tc-line--active': i === activeLine }"
                      :ref="el => { if (el) tcLineRefs[i] = el }"
                      @click="seekToLine(i)"
                    >{{ line }}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right: info -->
          <div class="learn-right">

            <!-- Badge row + IPA hero -->
            <div class="info-card info-card--hero">
              <div class="badge-row">
                <span class="badge" :class="`badge--${phoneme.type}`">{{ phoneme.type }}</span>
                <span class="badge badge--neutral">{{ phoneme.subtype }}</span>
                <span class="badge badge--neutral" v-if="phoneme.type === 'consonant'">
                  {{ phoneme.voiced ? 'voiced' : 'voiceless' }}
                </span>
                <span class="badge badge--mastered" v-if="isMastered(phoneme.id)">
                  <Check :size="10" :stroke-width="3" /> mastered
                </span>
              </div>
              <div class="ipa-hero">
                <span class="ipa-display" :class="`ipa--${phoneme.type}`">{{ phoneme.ipa }}</span>
                <MouthDiagram :phoneme-id="phoneme.id" :size="110" />
              </div>
            </div>

            <!-- Right panel sections -->
            <div class="right-panel">
              <!-- Examples -->
              <div class="info-section">
                <div class="info-label">Example words</div>
                <div class="examples-row">
                  <button
                    v-for="word in phoneme.examples"
                    :key="word"
                    class="ex-chip"
                    @click="play(word)"
                  >
                    <Volume2 :size="12" :stroke-width="2" />
                    {{ word }}
                  </button>
                </div>
              </div>

              <!-- Mouth tip -->
              <div class="info-section">
                <div class="info-label">How to make this sound</div>
                <p class="mouth-tip">{{ phoneme.mouthTip }}</p>
              </div>

              <!-- Spelling patterns -->
              <div class="info-section" v-if="spellingPatterns.length">
                <div class="info-label">Common spellings</div>
                <div class="spelling-row">
                  <span v-for="sp in spellingPatterns" :key="sp" class="spell-chip">{{ sp }}</span>
                </div>
              </div>
            </div>

          </div>
        </div>

        <!-- Practice CTA -->
        <div class="phase-footer">
          <div class="footer-hint" v-if="!isMastered(phoneme.id)">
            Watch the video and study the sound, then take the practice quiz.
          </div>
          <div class="footer-actions">
            <button class="btn-primary" @click="startPractice">
              Practice this sound
              <ArrowRight :size="15" :stroke-width="2.2" />
            </button>
            <RouterLink v-if="nextPhoneme && isMastered(phoneme.id)" :to="`/learn/${encodeURIComponent(nextPhoneme.id)}`" class="btn-ghost">
              Skip to next
            </RouterLink>
          </div>
        </div>

      </div>

    </template>
  </div>

  <!-- ── PRACTICE MODAL ── -->
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="phase === 'practice' && phoneme" class="modal-backdrop" @click.self="closeModal">
        <div class="modal-sheet">

          <!-- Modal header -->
          <div class="modal-header">
            <div class="modal-header-left">
              <span class="modal-ipa" :class="`ipa--${phoneme.type}`">{{ phoneme.ipa }}</span>
              <div class="modal-header-meta">
                <span class="modal-title">Practice</span>
                <div class="modal-examples">
                  <span v-for="word in phoneme.examples" :key="word" class="modal-ex">{{ word }}</span>
                </div>
              </div>
            </div>
            <div class="modal-header-right">
              <div class="modal-prog">
                <div class="mprog-bar">
                  <div class="mprog-fill" :style="{ width: (qIndex / totalQuestions * 100) + '%' }"></div>
                </div>
                <span class="mprog-text">{{ qIndex }} / {{ totalQuestions }}</span>
              </div>
              <button class="modal-close" @click="closeModal" title="Close">
                <X :size="16" :stroke-width="2" />
              </button>
            </div>
          </div>

          <!-- Modal body -->
          <div class="modal-body">

            <!-- Result card -->
            <div v-if="practiceComplete" class="result-card">
              <div class="result-score">
                <span class="rs-n">{{ correctCount }}</span>
                <span class="rs-d">/{{ totalQuestions }}</span>
              </div>
              <p class="result-msg">
                {{ correctCount === totalQuestions ? 'Perfect! Sound mastered.' :
                   correctCount >= totalQuestions * 0.67 ? 'Well done!' : 'Keep practicing.' }}
              </p>

              <div class="result-actions" v-if="correctCount === totalQuestions">
                <div class="mastered-notice">
                  <Check :size="14" :stroke-width="2.5" /> This sound is now marked as mastered.
                </div>
                <RouterLink v-if="nextPhoneme" :to="`/learn/${encodeURIComponent(nextPhoneme.id)}`" class="btn-primary" @click="closeModal">
                  Next: {{ nextPhoneme.ipa }}
                  <ArrowRight :size="15" :stroke-width="2.2" />
                </RouterLink>
                <RouterLink v-else to="/learn" class="btn-primary" @click="closeModal">
                  All done! <ArrowRight :size="15" :stroke-width="2.2" />
                </RouterLink>
                <button class="btn-ghost" @click="restartPractice">Try again</button>
              </div>

              <div class="result-actions" v-else>
                <button class="btn-primary" @click="restartPractice">
                  Try again
                  <ArrowRight :size="15" :stroke-width="2.2" />
                </button>
                <button class="btn-ghost" @click="closeModal">Review sound</button>
              </div>
            </div>

            <!-- Question -->
            <div v-else-if="currentQ" class="q-card">
              <div class="q-type-badge">{{ qTypeBadge }}</div>
              <div class="q-prompt">{{ currentQ.prompt }}</div>

              <button v-if="currentQ.audio" class="btn-listen" @click="playAudio">
                <Volume2 :size="14" :stroke-width="2" />
                Listen
              </button>

              <div class="q-options">
                <button
                  v-for="(opt, i) in currentQ.options"
                  :key="i"
                  class="q-opt"
                  :class="{
                    'q-opt--correct': answered && i === currentQ.correctIndex,
                    'q-opt--wrong':   answered && selectedAnswer === i && i !== currentQ.correctIndex,
                  }"
                  :disabled="answered"
                  @click="selectAnswer(i)"
                >
                  <span class="opt-key" :class="{
                    'opt-key--correct': answered && i === currentQ.correctIndex,
                    'opt-key--wrong':   answered && selectedAnswer === i && i !== currentQ.correctIndex,
                  }">{{ 'ABCD'[i] }}</span>
                  <span class="opt-text">{{ opt }}</span>
                  <Check v-if="answered && i === currentQ.correctIndex"
                    :size="13" :stroke-width="2.5" class="opt-icon opt-icon--ok" />
                  <X v-if="answered && selectedAnswer === i && i !== currentQ.correctIndex"
                    :size="13" :stroke-width="2.5" class="opt-icon opt-icon--err" />
                </button>
              </div>

              <!-- Feedback -->
              <div v-if="answered" class="q-feedback">
                <div class="fb-msg">
                  <template v-if="selectedAnswer === currentQ.correctIndex">
                    <Check :size="13" :stroke-width="2.5" style="color:var(--ok)" />
                    <span style="color:var(--ok)">Correct</span>
                  </template>
                  <template v-else>
                    <X :size="13" :stroke-width="2.5" style="color:var(--err)" />
                    <span class="fb-wrong">Answer: <strong>{{ currentQ.options[currentQ.correctIndex] }}</strong></span>
                  </template>
                </div>
                <button class="btn-primary btn-sm" @click="nextQuestion">
                  {{ qIndex >= totalQuestions ? 'See results' : 'Next' }}
                  <ArrowRight :size="13" :stroke-width="2.2" />
                </button>
              </div>
            </div>

            <!-- Keyboard hint -->
            <div class="kb-hint" v-if="!practiceComplete">
              <template v-if="!answered">
                <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><kbd>4</kbd> choose
                <template v-if="currentQ?.audio"> &nbsp;·&nbsp; <kbd>Space</kbd> listen</template>
              </template>
              <template v-else>
                <kbd>Enter</kbd> next
              </template>
            </div>

          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import {
  ArrowLeft, ArrowRight, Volume2, Check, X,
  ChevronLeft, ChevronRight
} from 'lucide-vue-next'
import VideoPlayer from '../components/VideoPlayer.vue'
import MouthDiagram from '../components/MouthDiagram.vue'
import { phonemes } from '../data/phonemes'
import { getVideoPath, videoMap } from '../data/videoMap'
import { phonemeSpellings, quizWords } from '../data/quizWords'
import { useAudio } from '../composables/useAudio'
import { useProgress } from '../composables/useProgress'
import { parseVtt } from '../composables/useVtt'

const route = useRoute()
const { play } = useAudio()
const { isMastered, markMastered, markStudied } = useProgress()

// ── Learning order ──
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

// ── Current phoneme ──
const phoneme = computed(() => {
  const id = decodeURIComponent(route.params.id)
  return phonemes.find(p => p.id === id) || null
})

const posInOrder = computed(() => {
  if (!phoneme.value) return 0
  const i = learningOrder.indexOf(phoneme.value.id)
  return i === -1 ? '?' : i + 1
})

const prevPhoneme = computed(() => {
  const i = learningOrder.indexOf(phoneme.value?.id)
  if (i <= 0) return null
  const prevId = learningOrder[i - 1]
  return phonemes.find(p => p.id === prevId) || null
})

const nextPhoneme = computed(() => {
  const i = learningOrder.indexOf(phoneme.value?.id)
  if (i === -1 || i >= learningOrder.length - 1) return null
  const nextId = learningOrder[i + 1]
  return phonemes.find(p => p.id === nextId) || null
})

// ── Video + VTT ──
const videoPath = computed(() => phoneme.value ? getVideoPath(phoneme.value.id) : null)
const playerRef = ref(null)
const transcriptColRef = ref(null)
const tcLineRefs = ref([])
const cues = ref([])
const activeLine = ref(0)

const currentVttPath = computed(() => {
  if (!phoneme.value) return null
  const num = videoMap[phoneme.value.id]
  if (!num) return null
  return `/subtitles/${String(num).padStart(2, '0')}.vtt`
})

watch(currentVttPath, async (path) => {
  cues.value = []
  activeLine.value = 0
  tcLineRefs.value = []
  if (!path) return
  try {
    const r = await fetch(path)
    if (!r.ok) return
    cues.value = parseVtt(await r.text())
  } catch {}
}, { immediate: true })

watch(activeLine, async (i) => {
  await nextTick()
  const col = transcriptColRef.value
  const line = tcLineRefs.value[i]
  if (!col || !line) return
  const colTop = col.scrollTop
  const colH = col.clientHeight
  const lineTop = line.offsetTop
  const lineH = line.clientHeight
  // scroll so active line is vertically centered
  col.scrollTo({ top: lineTop - colH / 2 + lineH / 2, behavior: 'smooth' })
})

const transcriptLines = computed(() => cues.value.map(c => c.text))

function onTime(t) {
  if (!cues.value.length) return
  const idx = cues.value.findIndex(c => t >= c.start && t < c.end)
  const next = idx === -1 ? cues.value.findLastIndex(c => t >= c.start) : idx
  if (next !== -1 && next !== activeLine.value) activeLine.value = next
}

function seekToLine(i) {
  if (i < 0 || i >= cues.value.length) return
  const v = playerRef.value?.videoEl
  if (!v) return
  activeLine.value = i
  v.currentTime = cues.value[i].start
  v.play().catch(() => {})
}

// Mark studied when entering
watch(phoneme, (p) => {
  if (p) markStudied(p.id)
}, { immediate: true })

// ── Spelling patterns ──
const spellingPatterns = computed(() => {
  if (!phoneme.value) return []
  return phonemeSpellings[phoneme.value.id] || []
})

// ── Phase ──
const phase = ref('learn') // 'learn' | 'practice'

watch(phoneme, () => {
  phase.value = 'learn'
  resetPractice()
})

// ── Practice Quiz ──
const totalQuestions = 3
const questions = ref([])
const qIndex = ref(0)
const answered = ref(false)
const selectedAnswer = ref(null)
const correctCount = ref(0)

const currentQ = computed(() => questions.value[qIndex.value] || null)
const practiceComplete = computed(() => qIndex.value >= totalQuestions && questions.value.length > 0)

const qTypeBadge = computed(() => {
  if (!currentQ.value) return ''
  switch (currentQ.value.type) {
    case 'sound-spelling': return 'Sound · Spelling'
    case 'word-ipa':       return 'Word · IPA'
    case 'ipa-word':       return 'IPA · Word'
    default:               return ''
  }
})

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function buildQuestions(p) {
  const qs = []

  // Q1: Sound → Spelling
  const correctSpellings = phonemeSpellings[p.id]
  if (correctSpellings?.length) {
    const correct = correctSpellings[0]
    const allOther = Object.entries(phonemeSpellings)
      .filter(([pid]) => pid !== p.id)
      .flatMap(([, sp]) => sp)
    const pool = [...new Set(allOther)].filter(s => !correctSpellings.includes(s))
    const wrongs = shuffle(pool).slice(0, 3)
    const options = shuffle([correct, ...wrongs])
    qs.push({
      type: 'sound-spelling',
      prompt: `Which spelling commonly represents the sound ${p.ipa}?`,
      audio: p.exampleWord,
      options,
      correctIndex: options.indexOf(correct),
    })
  }

  // Q2: Word → IPA  (pick a word that contains this phoneme)
  const myWords = quizWords.filter(w => w.sounds.includes(p.id))
  const targetWord = myWords.length ? shuffle(myWords)[0] : shuffle(quizWords)[0]
  const wrongIPAs = shuffle(quizWords.filter(w => w.ipa !== targetWord.ipa).map(w => w.ipa))
    .slice(0, 3)
  const opts2 = shuffle([targetWord.ipa, ...wrongIPAs])
  qs.push({
    type: 'word-ipa',
    prompt: `What is the correct IPA transcription of "${targetWord.word}"?`,
    audio: targetWord.word,
    options: opts2,
    correctIndex: opts2.indexOf(targetWord.ipa),
  })

  // Q3: IPA → Word
  const targetWord2 = myWords.length > 1 ? shuffle(myWords.filter(w => w !== targetWord))[0] : shuffle(quizWords)[0]
  const wrongWords = shuffle(quizWords.filter(w => w.word !== targetWord2.word).map(w => w.word))
    .slice(0, 3)
  const opts3 = shuffle([targetWord2.word, ...wrongWords])
  qs.push({
    type: 'ipa-word',
    prompt: `Which word matches this pronunciation: ${targetWord2.ipa}?`,
    options: opts3,
    correctIndex: opts3.indexOf(targetWord2.word),
  })

  return qs
}

function startPractice() {
  if (!phoneme.value) return
  questions.value = buildQuestions(phoneme.value)
  qIndex.value = 0
  answered.value = false
  selectedAnswer.value = null
  correctCount.value = 0
  phase.value = 'practice'
}

function closeModal() {
  phase.value = 'learn'
  resetPractice()
}

function restartPractice() {
  if (!phoneme.value) return
  questions.value = buildQuestions(phoneme.value)
  qIndex.value = 0
  answered.value = false
  selectedAnswer.value = null
  correctCount.value = 0
}

function resetPractice() {
  questions.value = []
  qIndex.value = 0
  answered.value = false
  selectedAnswer.value = null
  correctCount.value = 0
}

function selectAnswer(i) {
  if (answered.value) return
  answered.value = true
  selectedAnswer.value = i
  if (i === currentQ.value.correctIndex) correctCount.value++
}

function nextQuestion() {
  qIndex.value++
  answered.value = false
  selectedAnswer.value = null

  // If just completed, check if all correct → mark mastered
  if (practiceComplete.value && correctCount.value === totalQuestions) {
    markMastered(phoneme.value.id)
  }
}

function playAudio() {
  if (currentQ.value?.audio) play(currentQ.value.audio)
}

// ── Keyboard ──
function onKey(e) {
  if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return

  if (phase.value === 'learn') {
    if (e.key === ' ') {
      e.preventDefault()
      const v = playerRef.value?.videoEl
      if (v) v.paused ? v.play().catch(() => {}) : v.pause()
    }
    return
  }

  // practice modal: Escape closes
  if (e.key === 'Escape') { closeModal(); return }

  // practice phase
  if (practiceComplete.value) return
  const q = currentQ.value
  if (!q) return
  if (!answered.value) {
    if (e.key === '1') selectAnswer(0)
    else if (e.key === '2') selectAnswer(1)
    else if (e.key === '3') selectAnswer(2)
    else if (e.key === '4') selectAnswer(3)
    else if (e.key === ' ' && q.audio) { e.preventDefault(); playAudio() }
  } else {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nextQuestion() }
  }
}

onMounted(() => document.addEventListener('keydown', onKey))
onUnmounted(() => document.removeEventListener('keydown', onKey))
</script>

<style scoped>
.phoneme-page {
  max-width: 980px;
  margin: 0 auto;
  padding: 0 36px 100px;
}

/* Top bar */
.top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 0 20px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 32px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--text-3);
  transition: color .15s;
  letter-spacing: 0.01em;
}
.back-link:hover { color: var(--text-2); }

.breadcrumb {
  display: flex;
  align-items: center;
  gap: 10px;
}

.bc-pos {
  font-size: 12px;
  color: var(--text-4);
  letter-spacing: 0.02em;
}

.bc-nav {
  display: flex;
  gap: 2px;
}

.bc-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 7px;
  color: var(--text-3);
  transition: color .15s, background .15s;
}
.bc-btn:hover { color: var(--text); background: var(--bg-2); }

/* Not found */
.not-found {
  padding: 80px 0;
  text-align: center;
  color: var(--text-3);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

/* ── LEARN PHASE ── */

/* Badge row */
.badge-row {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  padding: 3px 9px;
  border-radius: 5px;
  letter-spacing: 0.07em;
}

.badge--consonant { color: var(--green);  background: var(--green-dim);  border: 1px solid rgba(74,222,128,.2); }
.badge--vowel     { color: var(--blue);   background: var(--blue-dim);   border: 1px solid rgba(96,165,250,.2); }
.badge--diphthong { color: var(--purple); background: var(--purple-dim); border: 1px solid rgba(192,132,252,.2); }
.badge--neutral   { color: var(--text-3); background: transparent;       border: 1px solid var(--border-2); }
.badge--mastered  { color: var(--ok);     background: var(--ok-dim);     border: 1px solid rgba(74,222,128,.25); }

/* IPA hero — the star of the page */
.ipa-hero {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.ipa-display {
  font-size: 64px;
  font-weight: 300;
  line-height: 1;
  letter-spacing: -0.02em;
}

.ipa--consonant { color: var(--green); }
.ipa--vowel     { color: var(--blue); }
.ipa--diphthong { color: var(--purple); }

.info-card--hero {
  background: var(--bg-1);
  border: 1px solid var(--border-2);
  border-radius: var(--r-lg);
  padding: 20px 22px 24px;
}

/* Learn grid */
.learn-grid {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 24px;
  align-items: stretch;
  margin-bottom: 100px;
}

.learn-left, .learn-right {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

/* Card section (video wrapper) */
.card-section {
  background: var(--bg-1);
  border: 1px solid var(--border-2);
  border-radius: var(--r-lg);
  overflow: hidden;
}

.card-section :deep(.player) { border-radius: 0; }

.card-section-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-4);
  padding: 10px 16px;
  border-bottom: 1px solid var(--border);
}

.no-video {
  padding: 40px 20px;
  text-align: center;
  color: var(--text-3);
  font-size: 14px;
}

/* Video on top, transcript below */
.video-transcript-row { display: flex; flex-direction: column; }

.transcript-col {
  border-top: 1px solid var(--border);
  overflow-y: auto;
  max-height: 220px;
  scroll-behavior: smooth;
}

.tc-lines { padding: 12px 0; }

.tc-line {
  font-size: 14px;
  line-height: 1.75;
  color: var(--text-4);
  padding: 6px 20px;
  cursor: pointer;
  transition: color .2s, background .2s, font-size .2s;
  opacity: 0.55;
}
.tc-line:hover { color: var(--text-2); background: rgba(255,255,255,0.03); opacity: 1; }
.tc-line--active {
  color: var(--text);
  font-size: 16.5px;
  font-weight: 500;
  background: rgba(255,153,0,0.09);
  border-left: 3px solid var(--accent);
  padding-left: 17px;
  opacity: 1;
  box-shadow: inset 0 0 0 1px rgba(255,153,0,0.06);
}

/* Right panel: sections without card boxes */
.info-section {
  padding: 14px 0;
  border-bottom: 1px solid var(--border);
}
.info-section:last-child { border-bottom: none; }

.info-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-4);
  margin-bottom: 10px;
}

.examples-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ex-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 7px 13px;
  border: 1px solid var(--border-2);
  border-radius: 8px;
  font-size: 14px;
  color: var(--text-2);
  background: var(--bg-2);
  transition: all .15s;
}
.ex-chip:hover { border-color: var(--border-3); color: var(--text); background: var(--bg-3); }

.mouth-tip {
  font-size: 16px;
  line-height: 1.8;
  color: var(--text-2);
}

.spelling-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.spell-chip {
  display: inline-block;
  font-size: 13px;
  font-weight: 600;
  padding: 5px 11px;
  border: 1px solid var(--border-2);
  border-radius: 7px;
  color: var(--text-2);
  background: var(--bg-2);
  font-family: 'SF Mono', 'Fira Code', monospace;
}

.right-panel {
  background: var(--bg-1);
  border: 1px solid var(--border-2);
  border-radius: var(--r-lg);
  padding: 4px 20px 8px;
}

/* Keep old info-card class for hero only */
.info-card {
  background: var(--bg-1);
  border: 1px solid var(--border-2);
  border-radius: var(--r-lg);
  padding: 18px 20px;
}

/* Phase footer — fixed bottom bar */
.phase-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 80;
  background: rgba(13,13,13,0.92);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-top: 1px solid var(--border);
  padding: 16px 40px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.footer-hint {
  font-size: 14px;
  color: var(--text-3);
  flex: 1;
  min-width: 0;
}

.footer-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.btn-primary {
  padding: 14px 28px;
  font-size: 16px;
}

.btn-ghost {
  padding: 14px 24px;
  font-size: 16px;
}

/* ── PRACTICE MODAL ── */

.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 200;
  background: rgba(0,0,0,0.6);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.modal-sheet {
  width: 100%;
  max-width: 680px;
  background: var(--bg-0, #0d0d0d);
  border: 1px solid var(--border-2);
  border-bottom: none;
  border-radius: var(--r-xl) var(--r-xl) 0 0;
  display: flex;
  flex-direction: column;
  max-height: 92vh;
  overflow: hidden;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
}

.modal-header-left {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.modal-ipa {
  font-size: 40px;
  font-weight: 300;
  line-height: 1;
  letter-spacing: -0.02em;
  flex-shrink: 0;
}

.modal-header-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.modal-title {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: var(--text-4);
}

.modal-examples {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.modal-ex {
  font-size: 13px;
  color: var(--text-3);
}

.modal-header-right {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
}

.modal-prog {
  display: flex;
  align-items: center;
  gap: 10px;
}

.mprog-bar {
  width: 90px;
  height: 3px;
  background: var(--bg-3);
  border-radius: 2px;
  overflow: hidden;
}

.mprog-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 2px;
  transition: width .3s;
}

.mprog-text {
  font-size: 12px;
  color: var(--text-3);
  white-space: nowrap;
}

.modal-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  color: var(--text-3);
  transition: color .15s, background .15s;
}
.modal-close:hover { color: var(--text); background: var(--bg-2); }

.modal-body {
  overflow-y: auto;
  padding: 28px 24px 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

/* Modal enter/leave transitions */
.modal-enter-active, .modal-leave-active {
  transition: opacity .25s ease;
}
.modal-enter-active .modal-sheet,
.modal-leave-active .modal-sheet {
  transition: transform .3s cubic-bezier(.32,0,.67,0);
}
.modal-enter-from, .modal-leave-to {
  opacity: 0;
}
.modal-enter-from .modal-sheet,
.modal-leave-to .modal-sheet {
  transform: translateY(100%);
}

/* Result card */
.result-card {
  width: 100%;
  max-width: 520px;
  background: var(--bg-1);
  border: 1px solid var(--border-2);
  border-radius: var(--r-xl);
  padding: 52px 40px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.result-score {
  display: flex;
  align-items: baseline;
  gap: 4px;
  margin-bottom: 4px;
}

.rs-n {
  font-size: 72px;
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 1;
  color: var(--text);
}

.rs-d { font-size: 28px; color: var(--text-3); }

.result-msg {
  font-size: 20px;
  font-weight: 600;
  color: var(--text);
  margin-bottom: 4px;
}

.mastered-notice {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--ok);
  padding: 8px 14px;
  background: var(--ok-dim);
  border: 1px solid rgba(74,222,128,.25);
  border-radius: 8px;
}

.result-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
  width: 100%;
}

/* Question card */
.q-card {
  width: 100%;
  max-width: 580px;
  background: var(--bg-1);
  border: 1px solid var(--border-2);
  border-radius: var(--r-lg);
  overflow: hidden;
}

.q-type-badge {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-4);
  padding: 16px 20px 0;
}

.q-prompt {
  font-size: 17px;
  font-weight: 400;
  line-height: 1.6;
  color: var(--text);
  padding: 14px 20px 0;
}

.btn-listen {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 14px 20px;
  padding: 8px 14px;
  border: 1px solid var(--border-2);
  border-radius: 8px;
  font-size: 13px;
  color: var(--text-2);
  background: var(--bg-2);
  transition: all .15s;
}
.btn-listen:hover { border-color: var(--border-3); color: var(--text); }

.q-options {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 0 16px 16px;
}

.q-opt {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg-2);
  text-align: left;
  transition: all .15s;
  cursor: pointer;
}
.q-opt:hover:not(:disabled) { border-color: var(--border-2); background: var(--bg-3); }
.q-opt:disabled { cursor: default; }

.q-opt--correct { border-color: rgba(74,222,128,.35) !important; background: var(--ok-dim) !important; }
.q-opt--wrong   { border-color: rgba(248,113,113,.35) !important; background: var(--err-dim) !important; }

.opt-key {
  width: 26px; height: 26px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 6px;
  border: 1px solid var(--border-2);
  background: var(--bg-3);
  font-size: 11px; font-weight: 700;
  color: var(--text-3);
  flex-shrink: 0;
  transition: all .15s;
}
.opt-key--correct { background: var(--ok-dim);  border-color: rgba(74,222,128,.35);  color: var(--ok); }
.opt-key--wrong   { background: var(--err-dim); border-color: rgba(248,113,113,.35); color: var(--err); }

.opt-text { flex: 1; font-size: 15px; color: var(--text); }

.opt-icon { margin-left: auto; flex-shrink: 0; }
.opt-icon--ok  { color: var(--ok); }
.opt-icon--err { color: var(--err); }

/* Feedback */
.q-feedback {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-top: 1px solid var(--border);
  background: var(--bg-1);
}

.fb-msg {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
}
.fb-wrong { color: var(--text-2); }
.fb-wrong strong { color: var(--text); }

/* Shared buttons */
.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 11px 22px;
  background: var(--accent);
  color: #000;
  font-size: 14px;
  font-weight: 700;
  border-radius: var(--r);
  transition: background .15s;
  text-decoration: none;
  letter-spacing: -0.01em;
  white-space: nowrap;
}
.btn-primary:hover { background: var(--accent-h); }

.btn-sm { padding: 8px 16px; font-size: 13px; }

.btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 11px 18px;
  border: 1px solid var(--border-2);
  border-radius: var(--r);
  font-size: 14px;
  color: var(--text-2);
  transition: all .15s;
  text-decoration: none;
  white-space: nowrap;
}
.btn-ghost:hover { border-color: var(--border-3); background: var(--bg-2); color: var(--text); }

/* Keyboard hint */
.kb-hint {
  margin-top: 16px;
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

/* Responsive */
@media (max-width: 820px) {
  .phoneme-page { padding: 0 20px 80px; }
  .learn-grid { grid-template-columns: 1fr; gap: 16px; }
  .ipa-display { font-size: 56px; }
}

@media (max-width: 480px) {
  .phoneme-page { padding: 0 16px 80px; }
  .ipa-display { font-size: 48px; }
  .result-card { padding: 36px 24px; }
  .rs-n { font-size: 56px; }
  .modal-sheet { max-height: 96vh; }
  .modal-header { padding: 16px 18px; }
  .modal-body { padding: 20px 16px 32px; }
  .modal-ipa { font-size: 32px; }
  .mprog-bar { width: 60px; }
}
</style>
