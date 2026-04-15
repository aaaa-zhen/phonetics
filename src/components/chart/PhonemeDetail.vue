<template>
  <div class="detail">
    <div class="detail-head">
      <div>
        <span class="detail-ipa" :class="`ipa--${phoneme.type}`">{{ phoneme.ipa }}</span>
        <div class="detail-tags">
          <span class="tag" :class="`tag--${phoneme.type}`">{{ phoneme.type }}</span>
          <span class="tag">{{ phoneme.subtype }}</span>
          <span class="tag" v-if="phoneme.type === 'consonant'">
            {{ phoneme.voiced ? 'voiced' : 'voiceless' }}
          </span>
        </div>
      </div>
      <button class="close-btn" @click="$emit('close')">
        <X :size="14" :stroke-width="2.5" />
      </button>
    </div>

    <div class="detail-block">
      <div class="block-label">How to make this sound</div>
      <p class="tip-text">{{ phoneme.mouthTip }}</p>
    </div>

    <div class="detail-block last">
      <div class="block-label">Examples</div>
      <div class="words">
        <button
          v-for="word in phoneme.examples"
          :key="word"
          class="word-btn"
          @click="play(word)"
        >
          <Volume2 :size="12" :stroke-width="2" />
          {{ word }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { X, Volume2 } from 'lucide-vue-next'
import { useAudio } from '../../composables/useAudio'

defineProps({ phoneme: { type: Object, required: true } })
defineEmits(['close'])

const { play } = useAudio()
</script>

<style scoped>
.detail {
  background: var(--bg-1);
  border: 1px solid var(--border-2);
  border-radius: var(--r-lg);
  overflow: hidden;
}

.detail-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 24px 22px 20px;
  border-bottom: 1px solid var(--border);
}

.detail-ipa {
  display: block;
  font-size: 44px;
  font-weight: 400;
  line-height: 1;
  letter-spacing: -0.02em;
  margin-bottom: 12px;
}
.ipa--consonant { color: var(--green); }
.ipa--vowel     { color: var(--blue); }
.ipa--diphthong { color: var(--purple); }

.detail-tags { display: flex; gap: 6px; flex-wrap: wrap; }

.tag {
  font-size: 11px;
  padding: 4px 10px;
  border-radius: 6px;
  border: 1px solid var(--border-2);
  color: var(--text-3);
  background: var(--bg-2);
  text-transform: capitalize;
}
.tag--consonant { color: var(--green);  border-color: rgba(74,222,128,.22);  background: var(--green-dim); }
.tag--vowel     { color: var(--blue);   border-color: rgba(96,165,250,.22);  background: var(--blue-dim); }
.tag--diphthong { color: var(--purple); border-color: rgba(192,132,252,.22); background: var(--purple-dim); }

.close-btn {
  width: 30px; height: 30px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 8px;
  color: var(--text-3);
  transition: all .15s;
  flex-shrink: 0;
}
.close-btn:hover { background: var(--bg-3); color: var(--text); }

.detail-block {
  padding: 20px 22px;
  border-bottom: 1px solid var(--border);
}
.detail-block.last { border-bottom: none; }

.block-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-3);
  margin-bottom: 12px;
}

.tip-text {
  font-size: 14px;
  line-height: 1.75;
  color: var(--text-2);
}

.words { display: flex; flex-wrap: wrap; gap: 7px; }

.word-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border: 1px solid var(--border-2);
  border-radius: 8px;
  font-size: 14px;
  color: var(--text-2);
  background: var(--bg-2);
  transition: all .15s;
}
.word-btn:hover { border-color: var(--border-3); color: var(--text); background: var(--bg-3); }
</style>
