<template>
  <button
    class="card"
    :class="[`card--${phoneme.type}`, { 'card--on': selected }]"
    :title="`${phoneme.ipa} · ${phoneme.exampleWord}`"
    @click="handleClick"
  >
    <span class="ipa">{{ phoneme.ipa }}</span>
    <span class="word">{{ phoneme.exampleWord }}</span>
    <span class="playing" v-if="isPlaying && currentText === phoneme.exampleWord">
      <Volume2 :size="10" :stroke-width="2.5" />
    </span>
  </button>
</template>

<script setup>
import { Volume2 } from 'lucide-vue-next'
import { useAudio } from '../../composables/useAudio'

const props = defineProps({
  phoneme: { type: Object, required: true },
  selected: { type: Boolean, default: false },
})

const emit = defineEmits(['select'])
const { play, isPlaying, currentText } = useAudio()

function handleClick() {
  play(props.phoneme.exampleWord)
  emit('select', props.phoneme)
}
</script>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 5px;
  padding: 14px 10px;
  min-width: 74px;
  min-height: 74px;
  border: 1px solid var(--border);
  border-radius: var(--r);
  background: var(--bg-1);
  position: relative;
  transition: all .15s;
}

.card:hover {
  border-color: var(--border-2);
  background: var(--bg-2);
}

.card--consonant { color: var(--green); }
.card--vowel     { color: var(--blue); }
.card--diphthong { color: var(--purple); }

.card--on { border-color: currentColor; }
.card--on.card--consonant { background: var(--green-dim); }
.card--on.card--vowel     { background: var(--blue-dim); }
.card--on.card--diphthong { background: var(--purple-dim); }

.ipa  { font-size: 20px; font-weight: 400; line-height: 1; }
.word { font-size: 11px; color: var(--text-4); line-height: 1; }

.playing {
  position: absolute;
  top: 5px;
  right: 5px;
  animation: pulse .7s ease-in-out infinite alternate;
}

@keyframes pulse {
  from { opacity: .3; }
  to   { opacity: 1; }
}
</style>
