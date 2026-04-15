import { ref, watch } from 'vue'

const STORAGE_KEY = 'phonetics-progress-v1'

// mastered: Set of phoneme IDs the user has passed the mini-quiz for
// studied:  Set of phoneme IDs the user has at least opened/watched
const _mastered = ref(new Set(JSON.parse(localStorage.getItem(STORAGE_KEY + '-mastered') || '[]')))
const _studied   = ref(new Set(JSON.parse(localStorage.getItem(STORAGE_KEY + '-studied')   || '[]')))

watch(_mastered, v => localStorage.setItem(STORAGE_KEY + '-mastered', JSON.stringify([...v])), { deep: true })
watch(_studied,  v => localStorage.setItem(STORAGE_KEY + '-studied',  JSON.stringify([...v])), { deep: true })

export function useProgress() {
  function markStudied(id) {
    if (!_studied.value.has(id)) {
      _studied.value = new Set([..._studied.value, id])
    }
  }

  function markMastered(id) {
    markStudied(id)
    if (!_mastered.value.has(id)) {
      _mastered.value = new Set([..._mastered.value, id])
    }
  }

  function unmarkMastered(id) {
    const s = new Set(_mastered.value)
    s.delete(id)
    _mastered.value = s
  }

  function isStudied(id)   { return _studied.value.has(id) }
  function isMastered(id)  { return _mastered.value.has(id) }

  function reset() {
    _mastered.value = new Set()
    _studied.value  = new Set()
  }

  return {
    mastered: _mastered,
    studied:  _studied,
    markStudied,
    markMastered,
    unmarkMastered,
    isStudied,
    isMastered,
    reset,
  }
}
