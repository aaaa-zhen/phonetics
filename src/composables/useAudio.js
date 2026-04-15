import { ref } from 'vue'

const isPlaying = ref(false)
const currentText = ref('')

export function useAudio() {
  function play(text, options = {}) {
    if (isPlaying.value && currentText.value === text) return

    speechSynthesis.cancel()

    isPlaying.value = true
    currentText.value = text

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-GB'
    utterance.rate = options.slow ? 0.5 : 0.85

    const voices = speechSynthesis.getVoices()
    const englishVoice = voices.find(v => v.lang === 'en-GB') ||
                         voices.find(v => v.lang.startsWith('en'))
    if (englishVoice) utterance.voice = englishVoice

    utterance.onend = () => {
      isPlaying.value = false
      currentText.value = ''
    }
    utterance.onerror = () => {
      isPlaying.value = false
      currentText.value = ''
    }

    speechSynthesis.speak(utterance)
  }

  function playSound(phonemeId, exampleWord) {
    // For isolated sounds, we play a short carrier phrase
    // that emphasizes the target sound
    const soundText = exampleWord
    play(soundText, { slow: true })
  }

  function stop() {
    speechSynthesis.cancel()
    isPlaying.value = false
    currentText.value = ''
  }

  return { play, playSound, stop, isPlaying, currentText }
}
