<template>
  <div class="learn">

    <!-- Progress strip (only during lessons) -->
    <div class="progress-strip" v-if="step > 0 && step <= orderedPhonemes.length">
      <div class="strip-inner">
        <button class="strip-back" @click="prev">
          <ArrowLeft :size="15" :stroke-width="2.2" />
        </button>
        <div class="strip-bar">
          <div class="strip-fill" :style="{ width: (step / orderedPhonemes.length * 100) + '%' }"></div>
        </div>
        <span class="strip-count">{{ step }}<span class="strip-sep">/</span>{{ orderedPhonemes.length }}</span>
      </div>
    </div>

    <!-- Slide area -->
    <Transition :name="dir" mode="out-in">
      <div :key="step" class="slide">

        <!-- ── WELCOME ── -->
        <div v-if="step === 0" class="welcome">
          <div class="welcome-text">
            <h1>The Sounds<br/>of English</h1>
            <p>26 letters. 44 sounds.<br/>Learn each one, then practice.</p>
          </div>

          <div class="stats-row">
            <div class="stat">
              <span class="stat-n" style="color:var(--green)">24</span>
              <span class="stat-l">Consonants</span>
            </div>
            <div class="stat-div"></div>
            <div class="stat">
              <span class="stat-n" style="color:var(--blue)">12</span>
              <span class="stat-l">Vowels</span>
            </div>
            <div class="stat-div"></div>
            <div class="stat">
              <span class="stat-n" style="color:var(--purple)">8</span>
              <span class="stat-l">Diphthongs</span>
            </div>
          </div>

          <button class="btn-start" @click="next">
            Start learning
            <ArrowRight :size="16" :stroke-width="2.2" />
          </button>
        </div>

        <!-- ── SOUND LESSON ── -->
        <div v-else-if="currentPhoneme" class="lesson">

          <!-- Left col: video + transcript -->
          <div class="lesson-left">
            <VideoPlayer
              v-if="currentVideoPath"
              ref="playerRef"
              :key="currentVideoPath"
              :src="currentVideoPath"
              compact
              @timeupdate="onTime"
            />

            <div v-if="transcriptLines.length" class="transcript-strip">
              <button class="tc-nav-btn" @click.stop="seekToLine(activeLine - 1)" :disabled="activeLine === 0">
                <ChevronUp :size="14" :stroke-width="2.5" />
              </button>
              <div class="tc-single" @click="seekToLine(activeLine)">
                <Transition name="tc-slide" mode="out-in">
                  <span class="tc-cur" :key="activeLine">{{ transcriptLines[activeLine] }}</span>
                </Transition>
              </div>
              <button class="tc-nav-btn" @click.stop="seekToLine(activeLine + 1)" :disabled="activeLine >= transcriptLines.length - 1">
                <ChevronDown :size="14" :stroke-width="2.5" />
              </button>
            </div>
          </div>

          <!-- Right col: phoneme info -->
          <div class="lesson-right">

            <div class="phoneme-card">
              <!-- IPA + tags -->
              <div class="phoneme-top">
                <span class="phoneme-ipa" :class="`ipa--${currentPhoneme.type}`">
                  {{ currentPhoneme.ipa }}
                </span>
                <div class="phoneme-tags">
                  <span class="tag" :class="`tag--${currentPhoneme.type}`">{{ currentPhoneme.subtype }}</span>
                  <span class="tag" v-if="currentPhoneme.type === 'consonant'">
                    {{ currentPhoneme.voiced ? 'voiced' : 'voiceless' }}
                  </span>
                </div>
              </div>

              <!-- Examples -->
              <div class="phoneme-section">
                <div class="sec-label">Examples</div>
                <div class="examples">
                  <button
                    v-for="word in currentPhoneme.examples"
                    :key="word"
                    class="ex-btn"
                    @click="play(word)"
                  >
                    <Volume2 :size="12" :stroke-width="2.2" />
                    {{ word }}
                  </button>
                </div>
              </div>

              <!-- Mouth tip -->
              <div class="phoneme-section">
                <div class="sec-label">How to make this sound</div>
                <p class="mouth-tip">{{ currentPhoneme.mouthTip }}</p>
              </div>
            </div>

            <!-- Nav -->
            <div class="lesson-nav">
              <button class="btn-ghost" @click="prev">
                <ArrowLeft :size="15" :stroke-width="2.2" />
                Back
              </button>
              <button class="btn-primary" @click="next">
                {{ step < orderedPhonemes.length ? 'Next' : 'Finish' }}
                <ArrowRight :size="15" :stroke-width="2.2" />
              </button>
            </div>

          </div>
        </div>

        <!-- ── DONE ── -->
        <div v-else class="done">
          <div class="done-card">
            <CheckCircle2 :size="44" :stroke-width="1.4" style="color:var(--green)" />
            <h2>All 44 sounds complete</h2>
            <p>Time to test what you've learned.</p>
            <div class="done-btns">
              <RouterLink to="/quiz" class="btn-primary">
                Take the quiz <ArrowRight :size="15" :stroke-width="2.2" />
              </RouterLink>
              <RouterLink to="/chart" class="btn-ghost">Browse chart</RouterLink>
            </div>
          </div>
        </div>

      </div>
    </Transition>

    <!-- Keyboard hint -->
    <div class="kb-hint" v-if="step > 0 && step <= orderedPhonemes.length">
      <kbd>←</kbd><kbd>→</kbd>&nbsp;navigate &nbsp;·&nbsp; <kbd>Space</kbd>&nbsp;play/pause
    </div>

  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowLeft, ArrowRight, Volume2, CheckCircle2, ChevronUp, ChevronDown } from 'lucide-vue-next'
import VideoPlayer from '../components/VideoPlayer.vue'
import { phonemes } from '../data/phonemes'
import { getVideoPath, videoMap } from '../data/videoMap'
import { useAudio } from '../composables/useAudio'
import { parseVtt } from '../composables/useVtt'

const { play } = useAudio()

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

const orderedPhonemes = learningOrder
  .map(id => phonemes.find(p => p.id === id))
  .filter(Boolean)

const step      = ref(0)
const dir       = ref('right')
const playerRef = ref(null)
const introVideo = '/videos/02.mp4'

const currentPhoneme = computed(() =>
  (step.value > 0 && step.value <= orderedPhonemes.length)
    ? orderedPhonemes[step.value - 1]
    : null
)

const currentVideoPath = computed(() =>
  currentPhoneme.value ? getVideoPath(currentPhoneme.value.id) : null
)

// VTT cues: { start, end, text }[]
const cues = ref([])

const currentVttPath = computed(() => {
  if (!currentPhoneme.value) return null
  const num = videoMap[currentPhoneme.value.id]
  if (!num) return null
  return `/subtitles/${String(num).padStart(2,'0')}.vtt`
})

watch(currentVttPath, async (path) => {
  cues.value = []
  if (!path) return
  try {
    const r = await fetch(path)
    if (!r.ok) return
    cues.value = parseVtt(await r.text())
  } catch {}
}, { immediate: true })

// Active cue index driven by real video time
const activeLine = ref(0)

function onTime(currentTime) {
  if (!cues.value.length) return
  const idx = cues.value.findIndex(c => currentTime >= c.start && currentTime < c.end)
  const next = idx === -1
    ? cues.value.findLastIndex(c => currentTime >= c.start)
    : idx
  if (next !== -1 && next !== activeLine.value) {
    activeLine.value = next
  }
}

const transcriptLines = computed(() => cues.value.map(c => c.text))

function seekToLine(i) {
  if (i < 0 || i >= cues.value.length) return
  const v = playerRef.value?.videoEl
  if (!v) return
  activeLine.value = i
  v.currentTime = cues.value[i].start
  v.play().catch(() => {})
}

function next() {
  if (step.value <= orderedPhonemes.length) {
    dir.value = 'right'
    step.value++
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function prev() {
  if (step.value > 0) {
    dir.value = 'left'
    step.value--
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

watch(step, () => {
  activeLine.value = 0
  nextTick(() => playerRef.value?.play())
})

// Keyboard
function onKey(e) {
  if (['INPUT','TEXTAREA'].includes(e.target.tagName)) return
  if (e.key === 'ArrowRight') next()
  else if (e.key === 'ArrowLeft') prev()
  else if (e.key === ' ') {
    e.preventDefault()
    const v = playerRef.value?.videoEl
    if (v) v.paused ? v.play().catch(()=>{}) : v.pause()
  }
}

onMounted(() => document.addEventListener('keydown', onKey))
onUnmounted(() => document.removeEventListener('keydown', onKey))
</script>

<style scoped>
.learn {
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
}

/* ── Progress strip ── */
.progress-strip {
  position: sticky;
  top: var(--nav-h);
  z-index: 50;
  background: rgba(13,13,13,0.85);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}

.strip-inner {
  max-width: 1060px;
  margin: 0 auto;
  padding: 11px 28px;
  display: flex;
  align-items: center;
  gap: 14px;
}

.strip-back {
  color: var(--text-3);
  width: 28px; height: 28px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 7px;
  flex-shrink: 0;
  transition: color .15s, background .15s;
}
.strip-back:hover { color: var(--text); background: var(--bg-2); }

.strip-bar {
  flex: 1;
  height: 3px;
  background: var(--bg-3);
  border-radius: 2px;
  overflow: hidden;
}
.strip-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 2px;
  transition: width .4s ease;
}

.strip-count {
  font-size: 12px;
  color: var(--text-3);
  white-space: nowrap;
  min-width: 38px;
  text-align: right;
}
.strip-sep { margin: 0 1px; opacity: .5; }

/* ── Transitions ── */
.slide { flex: 1; }

.right-enter-active, .right-leave-active,
.left-enter-active,  .left-leave-active {
  transition: opacity .18s ease;
}
.right-enter-from, .right-leave-to,
.left-enter-from,  .left-leave-to {
  opacity: 0;
}

/* ── Welcome ── */
.welcome {
  max-width: 480px;
  margin: 0 auto;
  padding: 100px 28px 100px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 56px;
}

.welcome-text { text-align: center; }

.welcome-text h1 {
  font-size: 52px;
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1.08;
  margin-bottom: 16px;
  color: var(--text);
}

.welcome-text p {
  font-size: 19px;
  color: var(--text-2);
  line-height: 1.55;
}

.stats-row {
  display: flex;
  align-items: center;
  gap: 44px;
}

.stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.stat-n {
  font-size: 40px;
  font-weight: 600;
  letter-spacing: -0.03em;
  line-height: 1;
}

.stat-l {
  font-size: 13px;
  color: var(--text-3);
}

.stat-div {
  width: 1px;
  height: 40px;
  background: var(--border-2);
}

.btn-start {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 14px 32px;
  background: var(--accent);
  color: #000;
  font-size: 16px;
  font-weight: 700;
  border-radius: var(--r);
  letter-spacing: -0.01em;
  transition: background .15s;
}
.btn-start:hover { background: var(--accent-h); }

/* ── Lesson ── */
.lesson {
  max-width: 1060px;
  margin: 0 auto;
  padding: 32px 20px 100px;
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 32px;
  align-items: start;
  width: 100%;
}

.lesson-left {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

/* Transcript — single-line strip */
.transcript-strip {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--bg-1);
  border: 1px solid var(--border-2);
  border-radius: var(--r);
  padding: 10px 12px;
  min-width: 0;
}

.tc-nav-btn {
  flex-shrink: 0;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 7px;
  color: var(--text-3);
  transition: color .15s, background .15s;
}
.tc-nav-btn:hover:not(:disabled) { color: var(--text); background: var(--bg-2); }
.tc-nav-btn:disabled { opacity: .25; cursor: default; }

.tc-single {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  cursor: pointer;
  text-align: center;
}

.tc-cur {
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-2);
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color .2s;
}

.tc-single:hover .tc-cur { color: var(--text); }

.tc-slide-enter-active, .tc-slide-leave-active {
  transition: opacity .2s ease, transform .2s ease;
}
.tc-slide-enter-from { opacity: 0; transform: translateY(6px); }
.tc-slide-leave-to   { opacity: 0; transform: translateY(-6px); }

/* Right panel */
.lesson-right {
  display: flex;
  flex-direction: column;
  gap: 14px;
  position: sticky;
  top: calc(var(--nav-h) + 54px);
  min-width: 0;
}

.phoneme-card {
  background: var(--bg-1);
  border: 1px solid var(--border-2);
  border-radius: var(--r-lg);
  overflow: hidden;
}

.phoneme-top {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px 20px 20px;
  border-bottom: 1px solid var(--border);
}

.phoneme-ipa {
  font-size: 56px;
  font-weight: 400;
  line-height: 1;
  letter-spacing: -0.02em;
  flex-shrink: 0;
}
.ipa--consonant { color: var(--green); }
.ipa--vowel     { color: var(--blue); }
.ipa--diphthong { color: var(--purple); }

.phoneme-tags {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.tag {
  display: inline-block;
  font-size: 11px;
  padding: 3px 9px;
  border-radius: 5px;
  border: 1px solid var(--border-2);
  color: var(--text-3);
  background: var(--bg-2);
  text-transform: capitalize;
  white-space: nowrap;
}

.tag--consonant { color: var(--green);  border-color: rgba(74,222,128,.22);  background: var(--green-dim); }
.tag--vowel     { color: var(--blue);   border-color: rgba(96,165,250,.22);  background: var(--blue-dim); }
.tag--diphthong { color: var(--purple); border-color: rgba(192,132,252,.22); background: var(--purple-dim); }

.phoneme-section {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
}
.phoneme-section:last-child { border-bottom: none; }

.sec-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-3);
  margin-bottom: 10px;
}

.examples {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ex-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  border: 1px solid var(--border-2);
  border-radius: 8px;
  font-size: 14px;
  color: var(--text-2);
  background: var(--bg-2);
  transition: all .15s;
}
.ex-btn:hover { border-color: var(--border-3); color: var(--text); background: var(--bg-3); }

.mouth-tip {
  font-size: 14px;
  line-height: 1.75;
  color: var(--text-2);
}

/* Lesson nav */
.lesson-nav {
  display: flex;
  gap: 10px;
}

.btn-primary {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 12px 20px;
  background: var(--accent);
  color: #000;
  font-size: 15px;
  font-weight: 700;
  border-radius: var(--r);
  transition: background .15s;
  text-decoration: none;
  letter-spacing: -0.01em;
}
.btn-primary:hover { background: var(--accent-h); }

.btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 12px 16px;
  border: 1px solid var(--border-2);
  border-radius: var(--r);
  font-size: 15px;
  color: var(--text-2);
  transition: all .15s;
  text-decoration: none;
}
.btn-ghost:hover { border-color: var(--border-3); background: var(--bg-2); color: var(--text); }

/* ── Done ── */
.done {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - var(--nav-h) - 80px);
  padding: 40px 28px;
}

.done-card {
  background: var(--bg-1);
  border: 1px solid var(--border-2);
  border-radius: var(--r-xl);
  padding: 56px 48px;
  text-align: center;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.done-card h2 {
  font-size: 26px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text);
}

.done-card p {
  font-size: 16px;
  color: var(--text-2);
}

.done-btns {
  display: flex;
  gap: 10px;
  margin-top: 8px;
  flex-wrap: wrap;
  justify-content: center;
}

.done-btns .btn-primary { flex: none; }

/* ── Keyboard hint ── */
.kb-hint {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12px;
  color: var(--text-4);
  display: flex;
  align-items: center;
  gap: 4px;
  pointer-events: none;
  white-space: nowrap;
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

/* ── Responsive ── */
@media (max-width: 860px) {
  .lesson {
    grid-template-columns: 1fr;
    gap: 28px;
  }
  .lesson-right { position: static; }
}

@media (max-width: 600px) {
  .welcome { padding: 52px 20px 80px; }
  .welcome-text h1 { font-size: 36px; }
  .lesson { padding: 24px 16px 80px; }
  .phoneme-ipa { font-size: 48px; }
  .kb-hint { display: none; }
}
</style>
