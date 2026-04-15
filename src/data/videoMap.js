// Maps phoneme IDs to BBC Pronunciation Tips video numbers
// Video 02 is the introduction, not a specific sound
export const videoMap = {
  // Short vowels
  'ɪ': 1,    // Short vowel /ɪ/ - bid, tip, minute
  'ʊ': 3,    // Short vowel /ʊ/ - foot, put, good
  'ʌ': 4,    // Short vowel /ʌ/ - strut, mud, love
  'ə': 5,    // Schwa /ə/ - the, of, butter
  'æ': 6,    // Short vowel /æ/ - trap, stamp, back
  'ɒ': 7,    // Short vowel /ɒ/ - lot, odd, wash
  'e': 9,    // Short vowel /e/ - dress, head, bed

  // Long vowels
  'iː': 8,   // Long vowel /iː/ - fleece, sea, machine
  'ɑː': 11,  // Long vowel /ɑː/ - father, start, hard
  'ɜː': 13,  // Long vowel /ɜː/ - nurse, stir, learn
  'uː': 15,  // Long vowel /uː/ - blue, two, goose
  'ɔː': 16,  // Long vowel /ɔː/ - law, north, war

  // Diphthongs
  'eɪ': 19,  // Diphthong /eɪ/ - face, day, break
  'ɪə': 22,  // Diphthong /ɪə/ - near, hear, weary
  'aʊ': 23,  // Diphthong /aʊ/ - mouth, now, fowl
  'əʊ': 24,  // Diphthong /əʊ/ - boat, show, know
  'eə': 26,  // Diphthong /eə/ - square, fair, pair
  'ʊə': 27,  // Diphthong /ʊə/ - tour, pure, cure
  'aɪ': 28,  // Diphthong /aɪ/ - price, high, try
  'ɔɪ': 35,  // Diphthong /ɔɪ/ - choice, noise, boy

  // Consonants
  'θ': 10,   // Voiceless /θ/ - thin, think, path
  'd': 12,   // Voiced /d/ - did, dame, odd, ladder
  'n': 14,   // Consonant /n/ - nice, funny, son
  'ð': 17,   // Voiced /ð/ - this, other, smooth
  'm': 18,   // Consonant /m/ - hammer, mime, more
  'ʃ': 20,   // Voiceless /ʃ/ - ship, sure, national
  'p': 21,   // Voiceless /p/ - pack, pan, pop
  'dʒ': 25,  // Voiced /dʒ/ - judge, age, soldier
  'tʃ': 29,  // Voiceless /tʃ/ - teacher, match, church
  't': 30,   // Voiceless /t/ - tin, button, get
  's': 31,   // Voiceless /s/ - soon, mister, hiss
  'ʒ': 32,   // Voiced /ʒ/ - pleasure, leisure, vision
  'f': 33,   // Voiceless /f/ - fat, coffee, fluff
  'b': 34,   // Voiced /b/ - back, habit, job
  'ŋ': 36,   // Consonant /ŋ/ - rung, anger, thanks
  'k': 37,   // Voiceless /k/ - came, lucky, sick
  'r': 38,   // Consonant /r/ - right, wrong, sorry
  'v': 39,   // Voiced /v/ - view, heavy, move
  'j': 40,   // Consonant /j/ - yet, use, beauty
  'w': 41,   // Consonant /w/ - wet, one, when
  'z': 42,   // Voiced /z/ - zero, music, roses
  'l': 43,   // Consonant /l/ - light, valley, feel
  'h': 44,   // Voiceless /h/ - hot, whole, ahead
  'ɡ': 45,   // Voiced /g/ - get, giggle, ghost
}

export const introVideo = 2

export function getVideoPath(phonemeId) {
  const num = videoMap[phonemeId]
  if (!num) return null
  return `/videos/${String(num).padStart(2, '0')}.mp4`
}
