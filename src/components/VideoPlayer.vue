<template>
  <div
    class="player"
    @mousemove="onMouseMove"
    @mouseleave="onMouseLeave"
    @click="toggle"
  >
    <video
      ref="videoEl"
      :src="src"
      :autoplay="autoplay"
      :muted="muted"
      playsinline
      @timeupdate="onTimeUpdate"
      @loadedmetadata="onLoaded"
      @play="onPlay"
      @pause="onPause"
      @ended="onPause"
    />

    <!-- Controls overlay -->
    <Transition name="fade">
      <div v-if="showControls" class="overlay" @click.stop>

        <!-- Center controls -->
        <div class="center-controls">
          <!-- Back 5s -->
          <button class="circle-btn circle-btn--sm" @click.stop="skip(-5)" title="Back 5s">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
              <path d="M3 3v5h5"/>
            </svg>
          </button>

          <!-- Play / Pause -->
          <button class="circle-btn circle-btn--lg" @click.stop="toggle">
            <Pause v-if="!paused" :size="28" :stroke-width="2.5" fill="currentColor" />
            <Play  v-else         :size="28" :stroke-width="2.5" fill="currentColor" style="margin-left:3px" />
          </button>

          <!-- Forward 5s -->
          <button class="circle-btn circle-btn--sm" @click.stop="skip(5)" title="Forward 5s">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
              stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/>
              <path d="M21 3v5h-5"/>
            </svg>
          </button>
        </div>

        <!-- Bottom bar -->
        <div class="bottom-bar">
          <div class="progress-bar" @click.stop="seek($event)">
            <div class="progress-fill" :style="{ width: progress + '%' }"></div>
          </div>
          <div class="time-row">
            <span class="time">{{ formatTime(currentTime) }}</span>
            <span class="time">{{ formatTime(duration) }}</span>
          </div>
        </div>

      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'
import { Play, Pause } from 'lucide-vue-next'

const props = defineProps({
  src:      String,
  autoplay: { type: Boolean, default: false },
  muted:    { type: Boolean, default: false },
  compact:  { type: Boolean, default: false },
})

const emit = defineEmits(['timeupdate'])

const videoEl     = ref(null)
const paused      = ref(!props.autoplay)
const progress    = ref(0)
const currentTime = ref(0)
const duration    = ref(0)
const showControls = ref(true)
let hideTimer = null

function formatTime(s) {
  if (!s || isNaN(s)) return '0:00'
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60).toString().padStart(2, '0')
  return `${m}:${sec}`
}

function startHideTimer() {
  clearTimeout(hideTimer)
  if (!paused.value) {
    hideTimer = setTimeout(() => { showControls.value = false }, 2500)
  }
}

function onMouseMove() {
  showControls.value = true
  startHideTimer()
}

function onMouseLeave() {
  if (!paused.value) {
    hideTimer = setTimeout(() => { showControls.value = false }, 1000)
  }
}

function toggle() {
  if (!videoEl.value) return
  if (videoEl.value.paused) videoEl.value.play().catch(() => {})
  else videoEl.value.pause()
}

function skip(s) {
  if (!videoEl.value) return
  videoEl.value.currentTime = Math.max(0, Math.min(videoEl.value.currentTime + s, duration.value))
  startHideTimer()
}

function seek(e) {
  if (!videoEl.value || !duration.value) return
  const rect = e.currentTarget.getBoundingClientRect()
  const ratio = Math.max(0, Math.min((e.clientX - rect.left) / rect.width, 1))
  videoEl.value.currentTime = ratio * duration.value
}

function onTimeUpdate() {
  if (!videoEl.value) return
  const d = videoEl.value.duration
  if (!d || isNaN(d)) return
  duration.value = d
  currentTime.value = videoEl.value.currentTime
  progress.value = (currentTime.value / d) * 100
  emit('timeupdate', currentTime.value, d)
}

function onLoaded() {
  if (videoEl.value) duration.value = videoEl.value.duration
}

function onPlay()  { paused.value = false; startHideTimer() }
function onPause() { paused.value = true; showControls.value = true; clearTimeout(hideTimer) }

function play() {
  if (videoEl.value) videoEl.value.play().catch(() => {})
}

watch(() => props.src, () => {
  progress.value = 0
  currentTime.value = 0
  duration.value = 0
  paused.value = true
  showControls.value = true
})

onBeforeUnmount(() => clearTimeout(hideTimer))

defineExpose({ play, videoEl })
</script>

<style scoped>
.player {
  width: 100%;
  position: relative;
  background: #000;
  border-radius: 0;
  overflow: hidden;
  cursor: pointer;
  /* max-width respects parent */
}

video {
  display: block;
  width: 100%;
  height: auto;
}

/* Overlay */
.overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(0,0,0,0.18);
}

/* Center controls */
.center-controls {
  display: flex;
  align-items: center;
  gap: 32px;
}

.circle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  color: #fff;
  position: relative;
  transition: transform .15s, background .15s;
}

.circle-btn:hover  { transform: scale(1.1); }
.circle-btn:active { transform: scale(0.93); }

.circle-btn--lg {
  width: 68px;
  height: 68px;
  background: rgba(0,0,0,0.55);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.circle-btn--sm {
  width: 48px;
  height: 48px;
  background: rgba(0,0,0,0.45);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}


/* Bottom bar */
.bottom-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 0 14px 10px;
}

.progress-bar {
  width: 100%;
  height: 4px;
  background: rgba(255,255,255,0.22);
  border-radius: 2px;
  cursor: pointer;
  transition: height .15s;
}

.progress-bar:hover { height: 6px; }

.progress-fill {
  height: 100%;
  background: var(--accent);
  border-radius: 2px;
  transition: width .1s linear;
}

.time-row {
  display: flex;
  justify-content: space-between;
  padding-top: 5px;
}

.time {
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  color: rgba(255,255,255,0.75);
}

/* Transition */
.fade-enter-active, .fade-leave-active { transition: opacity .25s ease; }
.fade-enter-from,  .fade-leave-to      { opacity: 0; }

@media (max-width: 480px) {
  .circle-btn--lg { width: 56px; height: 56px; }
  .circle-btn--sm { width: 40px; height: 40px; }
  .center-controls { gap: 20px; }
}
</style>
