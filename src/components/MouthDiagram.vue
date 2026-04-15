<template>
  <svg
    :width="size"
    :height="Math.round(size * 110 / 130)"
    viewBox="0 0 130 110"
    xmlns="http://www.w3.org/2000/svg"
    class="mouth-svg"
  >
    <!-- Background -->
    <rect width="130" height="110" rx="16" fill="#1e1612"/>

    <!-- ── Shared face structure ── -->
    <!-- Philtrum (upper lip dip) -->
    <path d="M 55 34 Q 60 30 65 34" fill="none" stroke="#a07858" stroke-width="1.4" stroke-linecap="round"/>
    <!-- Upper lip outline -->
    <path :d="upperLip" fill="none" stroke="#a07858" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Lower lip outline -->
    <path :d="lowerLip" fill="none" stroke="#a07858" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Chin curve -->
    <path d="M 28 82 Q 65 100 102 82" fill="none" stroke="#7a5840" stroke-width="1.2" stroke-linecap="round"/>
    <!-- Nasolabial folds (cheek lines) -->
    <path d="M 36 46 Q 30 58 32 70" fill="none" stroke="#7a5840" stroke-width="1" stroke-linecap="round" opacity="0.6"/>
    <path d="M 94 46 Q 100 58 98 70" fill="none" stroke="#7a5840" stroke-width="1" stroke-linecap="round" opacity="0.6"/>

    <!-- Inner mouth (cavity) when open -->
    <template v-if="isOpen">
      <clipPath id="mouth-clip">
        <path :d="mouthClip"/>
      </clipPath>
      <!-- Dark cavity -->
      <path :d="mouthClip" fill="#0d0906" opacity="0.85"/>
      <!-- Teeth -->
      <template v-if="showTeeth">
        <rect :x="teethX" :y="upperTeethY" :width="teethW" height="5" fill="#e8e0d0" rx="1" clip-path="url(#mouth-clip)"/>
        <rect :x="teethX" :y="lowerTeethY" :width="teethW" height="4.5" fill="#ddd5c5" rx="1" clip-path="url(#mouth-clip)"/>
      </template>
      <!-- Tongue tip for θ ð -->
      <template v-if="shape === 'tongue-teeth'">
        <ellipse cx="65" cy="60" rx="13" ry="5" fill="#c07870" clip-path="url(#mouth-clip)"/>
      </template>
      <!-- Upper teeth only for open-various -->
      <template v-if="shape === 'open-various' || shape === 'narrow-groove'">
        <rect :x="teethX" :y="upperTeethY" :width="teethW" height="5" fill="#e8e0d0" rx="1" clip-path="url(#mouth-clip)"/>
      </template>
    </template>

    <!-- Teeth-lip: upper teeth strip + lower lip tucked under -->
    <template v-if="shape === 'teeth-lip'">
      <rect x="42" y="47" width="46" height="7" fill="#e8e0d0" rx="1.5"/>
    </template>

    <!-- Lip seam line (closed mouth) -->
    <line v-if="shape === 'closed'" x1="36" y1="58" x2="94" y2="58" stroke="#8a6448" stroke-width="1.2" stroke-linecap="round"/>

  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  phonemeId: { type: String, required: true },
  size:      { type: Number, default: 120 },
})

const SHAPE_MAP = {
  'ɪ':  'spread-narrow', 'iː': 'spread-narrow', 'e':  'spread-narrow', 'eɪ': 'spread-narrow',
  'æ':  'spread-wide',   'aɪ': 'spread-wide',   'aʊ': 'spread-wide',
  'ə':  'neutral-slight','ʌ':  'neutral-slight', 'ɜː': 'neutral-slight',
  'ɪə': 'neutral-slight','eə': 'neutral-slight',
  'ɑː': 'neutral-open',  'ɒ':  'neutral-open',
  'uː': 'round-tight',   'w':  'round-tight',
  'ʊ':  'round-loose',   'ɔː': 'round-loose',   'ɔɪ': 'round-loose',
  'əʊ': 'round-loose',   'ʊə': 'round-loose',
  'p':  'closed',        'b':  'closed',         'm':  'closed',
  'f':  'teeth-lip',     'v':  'teeth-lip',
  'θ':  'tongue-teeth',  'ð':  'tongue-teeth',
  's':  'narrow-groove', 'z':  'narrow-groove',  'ʃ':  'narrow-groove',
  'ʒ':  'narrow-groove', 'tʃ': 'narrow-groove',  'dʒ': 'narrow-groove',
}

const shape = computed(() => SHAPE_MAP[props.phonemeId] ?? 'open-various')

// Whether mouth cavity is visible
const isOpen = computed(() => !['closed', 'teeth-lip'].includes(shape.value))

// Whether to show both teeth rows
const showTeeth = computed(() => ['spread-wide', 'neutral-open', 'tongue-teeth'].includes(shape.value))

// Upper lip path — varies by shape
const upperLip = computed(() => {
  switch (shape.value) {
    case 'spread-narrow':
      // Wide spread, barely open — M-curve, wide corners
      return 'M 34 58 C 42 50 52 46 58 45 C 61 44 64 44 67 45 C 73 46 83 50 96 58 C 83 54 72 52 67 53 C 64 53.5 61 53.5 58 53 C 52 52 42 54 34 58 Z'
    case 'spread-wide':
      // Wide, high arch, large opening
      return 'M 34 58 C 42 48 52 42 58 40 C 61 39 64 39 67 40 C 73 42 83 48 96 58 C 83 52 72 49 67 50 C 64 50.5 61 50.5 58 50 C 52 49 42 52 34 58 Z'
    case 'neutral-open':
      // Medium width, dropped jaw
      return 'M 40 58 C 47 47 54 43 60 41 C 62 40.5 63 40.5 65 41 C 71 43 78 47 90 58 C 78 52 70 49 65 50 C 63 50.3 62 50.3 60 50 C 54 49 47 52 40 58 Z'
    case 'round-tight':
      // Puckered — narrow, rounded, symmetric arc
      return 'M 46 57 C 48 47 56 43 65 43 C 74 43 82 47 84 57 C 78 51 72 49 65 49 C 58 49 52 51 46 57 Z'
    case 'round-loose':
      // Rounded oval
      return 'M 42 57 C 45 47 54 43 65 43 C 76 43 85 47 88 57 C 82 51 74 48 65 48 C 56 48 48 51 42 57 Z'
    case 'teeth-lip':
      // Upper lip pulled back, teeth exposed
      return 'M 38 52 C 44 43 53 39 59 38 C 61.5 37.5 63.5 37.5 66 38 C 72 39 81 43 92 52 C 81 48 71 46 66 47 C 63.5 47.3 61.5 47.3 59 47 C 53 46 44 48 38 52 Z'
    case 'tongue-teeth':
      return 'M 40 57 C 47 47 54 43 62 42 C 64 41.5 66 41.5 68 42 C 76 43 83 47 90 57 C 83 52 74 49 68 50 C 66 50.3 64 50.3 62 50 C 54 49 47 52 40 57 Z'
    case 'narrow-groove':
      // Slightly rounded, narrow slot
      return 'M 42 57 C 47 49 54 45 62 44 C 64 43.5 66 43.5 68 44 C 76 45 83 49 88 57 C 83 53 74 51 68 52 C 66 52.3 64 52.3 62 52 C 54 51 47 53 42 57 Z'
    case 'neutral-slight':
    default:
      return 'M 40 57 C 47 49 54 45 60 44 C 62.5 43.5 67.5 43.5 70 44 C 76 45 83 49 90 57 C 83 53 74 51 70 52 C 67.5 52.3 62.5 52.3 60 52 C 54 51 47 53 40 57 Z'
  }
})

// Lower lip path
const lowerLip = computed(() => {
  switch (shape.value) {
    case 'spread-narrow':
      return 'M 34 58 C 42 66 56 69 65 69 C 74 69 88 66 96 58 C 88 63 74 66 65 66 C 56 66 42 63 34 58 Z'
    case 'spread-wide':
      return 'M 34 60 C 42 74 56 79 65 79 C 74 79 88 74 96 60 C 88 68 74 73 65 73 C 56 73 42 68 34 60 Z'
    case 'neutral-open':
      return 'M 40 60 C 47 74 56 79 65 79 C 74 79 83 74 90 60 C 83 68 74 73 65 73 C 56 73 47 68 40 60 Z'
    case 'round-tight':
      return 'M 46 57 C 48 68 56 73 65 73 C 74 73 82 68 84 57 C 78 64 72 68 65 68 C 58 68 52 64 46 57 Z'
    case 'round-loose':
      return 'M 42 58 C 45 71 54 77 65 77 C 76 77 85 71 88 58 C 82 66 74 71 65 71 C 56 71 48 66 42 58 Z'
    case 'teeth-lip':
      // Lower lip tucked under upper teeth
      return 'M 38 58 C 44 68 56 72 65 72 C 74 72 81 68 92 58 C 81 64 74 68 65 68 C 56 68 44 64 38 58 Z'
    case 'tongue-teeth':
      return 'M 40 60 C 47 72 56 77 65 77 C 74 77 83 72 90 60 C 83 67 74 71 65 71 C 56 71 47 67 40 60 Z'
    case 'narrow-groove':
      return 'M 42 59 C 47 68 56 72 65 72 C 74 72 83 68 88 59 C 83 65 74 69 65 69 C 56 69 47 65 42 59 Z'
    case 'closed':
      return 'M 36 58 C 44 68 56 72 65 72 C 74 72 86 68 94 58 C 86 64 74 68 65 68 C 56 68 44 64 36 58 Z'
    case 'neutral-slight':
    default:
      return 'M 40 58 C 47 68 56 72 65 72 C 74 72 83 68 90 58 C 83 64 74 68 65 68 C 56 68 47 64 40 58 Z'
  }
})

// Mouth cavity clip path (inner area between lips)
const mouthClip = computed(() => {
  switch (shape.value) {
    case 'spread-narrow':
      return 'M 36 58 C 52 54 78 54 94 58 C 78 62 52 62 36 58 Z'
    case 'spread-wide':
      return 'M 36 58 C 52 52 78 52 94 58 L 94 62 C 78 68 52 68 36 62 Z'
    case 'neutral-open':
      return 'M 42 58 C 52 52 78 52 88 58 L 88 64 C 78 72 52 72 42 64 Z'
    case 'round-tight':
      return 'M 48 57 C 52 52 78 52 82 57 C 82 63 78 65 65 66 C 52 65 48 63 48 57 Z'
    case 'round-loose':
      return 'M 44 57 C 50 50 80 50 86 57 C 86 65 80 70 65 70 C 50 70 44 65 44 57 Z'
    case 'tongue-teeth':
      return 'M 42 57 C 52 51 78 51 88 57 L 88 62 C 78 70 52 70 42 62 Z'
    case 'narrow-groove':
      return 'M 44 57 C 54 53 76 53 86 57 C 86 61 76 63 65 64 C 54 63 44 61 44 57 Z'
    case 'neutral-slight':
    default:
      return 'M 42 57 C 52 53 78 53 88 57 C 88 62 78 66 65 67 C 52 66 42 62 42 57 Z'
  }
})

const teethX = computed(() => {
  const map = { 'spread-wide': 36, 'neutral-open': 44, 'tongue-teeth': 43 }
  return map[shape.value] ?? 44
})
const teethW = computed(() => {
  const map = { 'spread-wide': 58, 'neutral-open': 42, 'tongue-teeth': 44 }
  return map[shape.value] ?? 42
})
const upperTeethY = computed(() => {
  const map = { 'spread-wide': 52, 'neutral-open': 52, 'tongue-teeth': 52 }
  return map[shape.value] ?? 52
})
const lowerTeethY = computed(() => {
  const map = { 'spread-wide': 61, 'neutral-open': 62, 'tongue-teeth': 61 }
  return map[shape.value] ?? 62
})
</script>

<style scoped>
.mouth-svg {
  display: block;
  flex-shrink: 0;
}
</style>
