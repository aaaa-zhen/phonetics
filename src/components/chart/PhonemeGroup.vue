<template>
  <div class="group">
    <div class="group-head">
      <span class="group-name">{{ group.label }}</span>
      <span class="group-desc" v-if="group.description">{{ group.description }}</span>
    </div>
    <div class="group-grid">
      <PhonemeCard
        v-for="p in groupPhonemes"
        :key="p.id"
        :phoneme="p"
        :selected="selectedId === p.id"
        @select="$emit('select', $event)"
      />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { getPhonemeById } from '../../data/phonemes'
import PhonemeCard from './PhonemeCard.vue'

const props = defineProps({
  group: { type: Object, required: true },
  selectedId: { type: String, default: null },
})

defineEmits(['select'])

const groupPhonemes = computed(() =>
  props.group.ids.map(id => getPhonemeById(id)).filter(Boolean)
)
</script>

<style scoped>
.group { margin-bottom: 20px; }

.group-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  margin-bottom: 12px;
}

.group-name {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: var(--text-3);
}

.group-desc {
  font-size: 12px;
  color: var(--text-4);
}

.group-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}
</style>
