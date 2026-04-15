import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { phonemes, getPhonemeById } from '../data/phonemes'
import { quizWords, phonemeSpellings } from '../data/quizWords'

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function pickRandom(arr, count, exclude = []) {
  const filtered = arr.filter(item => !exclude.includes(item))
  return shuffle(filtered).slice(0, count)
}

export const useQuizStore = defineStore('quiz', () => {
  const quizType = ref('sound-spelling')
  const questions = ref([])
  const currentIndex = ref(0)
  const answered = ref(false)
  const selectedAnswer = ref(null)
  const score = ref(0)
  const totalAnswered = ref(0)

  // Load persisted stats
  const stats = ref(JSON.parse(localStorage.getItem('quiz-stats') || '{}'))

  const currentQuestion = computed(() => questions.value[currentIndex.value] || null)
  const isComplete = computed(() => currentIndex.value >= questions.value.length && questions.value.length > 0)
  const progress = computed(() => questions.value.length ? (currentIndex.value / questions.value.length) * 100 : 0)

  watch(stats, (val) => {
    localStorage.setItem('quiz-stats', JSON.stringify(val))
  }, { deep: true })

  function generateSoundSpelling(count = 10) {
    // Hear a phoneme → pick which letters commonly spell it
    const phonemeIds = shuffle(Object.keys(phonemeSpellings)).slice(0, count)

    return phonemeIds.map(id => {
      const phoneme = getPhonemeById(id)
      if (!phoneme) return null

      const correctSpellings = phonemeSpellings[id]
      const correct = correctSpellings[0]

      // Get wrong answers from other phonemes' spellings
      const allSpellings = Object.entries(phonemeSpellings)
        .filter(([pid]) => pid !== id)
        .flatMap(([, sp]) => sp)
      const wrongs = pickRandom([...new Set(allSpellings)], 3, correctSpellings)

      const options = shuffle([correct, ...wrongs])

      return {
        type: 'sound-spelling',
        prompt: `Which spelling makes the sound ${phoneme.ipa}?`,
        audio: phoneme.exampleWord,
        phoneme: phoneme,
        options,
        correctIndex: options.indexOf(correct),
      }
    }).filter(Boolean)
  }

  function generateWordIPA(count = 10) {
    // See a word → pick correct IPA
    const words = shuffle(quizWords).slice(0, count)

    return words.map(w => {
      const wrongIPAs = pickRandom(
        quizWords.map(qw => qw.ipa),
        3,
        [w.ipa]
      )
      const options = shuffle([w.ipa, ...wrongIPAs])

      return {
        type: 'word-ipa',
        prompt: `What is the correct pronunciation of "${w.word}"?`,
        audio: w.word,
        word: w.word,
        options,
        correctIndex: options.indexOf(w.ipa),
      }
    })
  }

  function generateIPAWord(count = 10) {
    // See IPA → pick which word it is
    const words = shuffle(quizWords).slice(0, count)

    return words.map(w => {
      const wrongWords = pickRandom(
        quizWords.map(qw => qw.word),
        3,
        [w.word]
      )
      const options = shuffle([w.word, ...wrongWords])

      return {
        type: 'ipa-word',
        prompt: `Which word matches this pronunciation: ${w.ipa}?`,
        ipa: w.ipa,
        options,
        correctIndex: options.indexOf(w.word),
      }
    })
  }

  function startQuiz(type) {
    quizType.value = type
    currentIndex.value = 0
    score.value = 0
    totalAnswered.value = 0
    answered.value = false
    selectedAnswer.value = null

    switch (type) {
      case 'sound-spelling':
        questions.value = generateSoundSpelling()
        break
      case 'word-ipa':
        questions.value = generateWordIPA()
        break
      case 'ipa-word':
        questions.value = generateIPAWord()
        break
    }
  }

  function answer(index) {
    if (answered.value) return
    answered.value = true
    selectedAnswer.value = index
    totalAnswered.value++

    const q = currentQuestion.value
    if (index === q.correctIndex) {
      score.value++
    }

    // Update stats
    const key = quizType.value
    if (!stats.value[key]) {
      stats.value[key] = { correct: 0, total: 0 }
    }
    stats.value[key].total++
    if (index === q.correctIndex) {
      stats.value[key].correct++
    }
  }

  function next() {
    currentIndex.value++
    answered.value = false
    selectedAnswer.value = null
  }

  function restart() {
    startQuiz(quizType.value)
  }

  return {
    quizType, questions, currentIndex, answered, selectedAnswer,
    score, totalAnswered, stats,
    currentQuestion, isComplete, progress,
    startQuiz, answer, next, restart,
  }
})
