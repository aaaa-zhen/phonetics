export const phonemes = [
  // === CONSONANTS: Plosives ===
  {
    id: 'p', ipa: '/p/', type: 'consonant', subtype: 'plosive', voiced: false,
    examples: ['pen', 'map', 'spin'],
    exampleWord: 'pen',
    mouthTip: 'Press both lips together, build up air pressure, then release with a quick burst. No vibration in your throat.'
  },
  {
    id: 'b', ipa: '/b/', type: 'consonant', subtype: 'plosive', voiced: true,
    examples: ['bat', 'cab', 'rubber'],
    exampleWord: 'bat',
    mouthTip: 'Same as /p/ but with throat vibration. Press lips together, then release. Feel your throat buzz.'
  },
  {
    id: 't', ipa: '/t/', type: 'consonant', subtype: 'plosive', voiced: false,
    examples: ['top', 'cat', 'butter'],
    exampleWord: 'top',
    mouthTip: 'Touch the tip of your tongue to the ridge behind your upper teeth. Build pressure, then release quickly.'
  },
  {
    id: 'd', ipa: '/d/', type: 'consonant', subtype: 'plosive', voiced: true,
    examples: ['dog', 'bad', 'ladder'],
    exampleWord: 'dog',
    mouthTip: 'Same as /t/ but with throat vibration. Tongue tip touches the ridge behind upper teeth.'
  },
  {
    id: 'k', ipa: '/k/', type: 'consonant', subtype: 'plosive', voiced: false,
    examples: ['cat', 'back', 'school'],
    exampleWord: 'cat',
    mouthTip: 'Raise the back of your tongue to touch the soft palate (back of the roof of your mouth). Release with a burst of air.'
  },
  {
    id: 'ɡ', ipa: '/ɡ/', type: 'consonant', subtype: 'plosive', voiced: true,
    examples: ['go', 'bag', 'bigger'],
    exampleWord: 'go',
    mouthTip: 'Same as /k/ but with throat vibration. Back of tongue touches the soft palate.'
  },

  // === CONSONANTS: Fricatives ===
  {
    id: 'f', ipa: '/f/', type: 'consonant', subtype: 'fricative', voiced: false,
    examples: ['fan', 'leaf', 'phone'],
    exampleWord: 'fan',
    mouthTip: 'Gently bite your lower lip with your upper teeth. Push air through the gap. No throat vibration.'
  },
  {
    id: 'v', ipa: '/v/', type: 'consonant', subtype: 'fricative', voiced: true,
    examples: ['van', 'love', 'river'],
    exampleWord: 'van',
    mouthTip: 'Same as /f/ but with throat vibration. Upper teeth on lower lip, push air through while buzzing.'
  },
  {
    id: 'θ', ipa: '/θ/', type: 'consonant', subtype: 'fricative', voiced: false,
    examples: ['think', 'bath', 'math'],
    exampleWord: 'think',
    mouthTip: 'Place the tip of your tongue between your upper and lower teeth. Blow air over your tongue. No throat vibration. This sound does NOT exist in Chinese.'
  },
  {
    id: 'ð', ipa: '/ð/', type: 'consonant', subtype: 'fricative', voiced: true,
    examples: ['this', 'mother', 'breathe'],
    exampleWord: 'this',
    mouthTip: 'Same as /θ/ but with throat vibration. Tongue between teeth, blow air while buzzing. This sound does NOT exist in Chinese.'
  },
  {
    id: 's', ipa: '/s/', type: 'consonant', subtype: 'fricative', voiced: false,
    examples: ['sun', 'bus', 'city'],
    exampleWord: 'sun',
    mouthTip: 'Place tongue tip near the ridge behind upper teeth (but don\'t touch). Push air through the narrow gap, making a hissing sound.'
  },
  {
    id: 'z', ipa: '/z/', type: 'consonant', subtype: 'fricative', voiced: true,
    examples: ['zoo', 'buzz', 'roses'],
    exampleWord: 'zoo',
    mouthTip: 'Same as /s/ but with throat vibration. It sounds like a buzzing bee.'
  },
  {
    id: 'ʃ', ipa: '/ʃ/', type: 'consonant', subtype: 'fricative', voiced: false,
    examples: ['she', 'fish', 'nation'],
    exampleWord: 'she',
    mouthTip: 'Pull your tongue slightly back from the /s/ position. Round your lips slightly. Push air through. Like saying "shh" to keep quiet.'
  },
  {
    id: 'ʒ', ipa: '/ʒ/', type: 'consonant', subtype: 'fricative', voiced: true,
    examples: ['measure', 'vision', 'garage'],
    exampleWord: 'measure',
    mouthTip: 'Same as /ʃ/ but with throat vibration. This sound is rare in English and does NOT exist in Chinese.'
  },
  {
    id: 'h', ipa: '/h/', type: 'consonant', subtype: 'fricative', voiced: false,
    examples: ['hat', 'hello', 'behind'],
    exampleWord: 'hat',
    mouthTip: 'Simply breathe out with your mouth open. Like fogging up a mirror. Very gentle, no tongue or lip contact needed.'
  },

  // === CONSONANTS: Affricates ===
  {
    id: 'tʃ', ipa: '/tʃ/', type: 'consonant', subtype: 'affricate', voiced: false,
    examples: ['church', 'match', 'nature'],
    exampleWord: 'church',
    mouthTip: 'Start with /t/ (tongue on ridge), then release into /ʃ/. It\'s like a quick "t" followed by "sh". One smooth motion.'
  },
  {
    id: 'dʒ', ipa: '/dʒ/', type: 'consonant', subtype: 'affricate', voiced: true,
    examples: ['judge', 'bridge', 'giant'],
    exampleWord: 'judge',
    mouthTip: 'Same as /tʃ/ but with throat vibration. Start with /d/, release into /ʒ/. Like the "j" in "jump".'
  },

  // === CONSONANTS: Nasals ===
  {
    id: 'm', ipa: '/m/', type: 'consonant', subtype: 'nasal', voiced: true,
    examples: ['man', 'swim', 'summer'],
    exampleWord: 'man',
    mouthTip: 'Close your lips and hum. Air flows through your nose. You can feel vibration in your lips and nose.'
  },
  {
    id: 'n', ipa: '/n/', type: 'consonant', subtype: 'nasal', voiced: true,
    examples: ['no', 'sun', 'dinner'],
    exampleWord: 'no',
    mouthTip: 'Touch your tongue tip to the ridge behind your upper teeth. Hum through your nose. Similar to Chinese "n".'
  },
  {
    id: 'ŋ', ipa: '/ŋ/', type: 'consonant', subtype: 'nasal', voiced: true,
    examples: ['sing', 'ring', 'think'],
    exampleWord: 'sing',
    mouthTip: 'Raise the back of your tongue to touch the soft palate. Hum through your nose. Like the "ng" ending in Chinese pinyin (e.g., "dang").'
  },

  // === CONSONANTS: Lateral ===
  {
    id: 'l', ipa: '/l/', type: 'consonant', subtype: 'lateral', voiced: true,
    examples: ['leg', 'bell', 'milk'],
    exampleWord: 'leg',
    mouthTip: 'Touch your tongue tip to the ridge behind your upper teeth. Let air flow around the sides of your tongue. Different from Chinese "l" — keep tongue tip up longer.'
  },

  // === CONSONANTS: Approximants ===
  {
    id: 'r', ipa: '/r/', type: 'consonant', subtype: 'approximant', voiced: true,
    examples: ['red', 'carry', 'write'],
    exampleWord: 'red',
    mouthTip: 'Curl your tongue tip slightly back without touching anything. Round your lips a little. This is very different from Chinese "r" — your tongue should NOT touch the roof of your mouth.'
  },
  {
    id: 'w', ipa: '/w/', type: 'consonant', subtype: 'approximant', voiced: true,
    examples: ['wet', 'swim', 'quick'],
    exampleWord: 'wet',
    mouthTip: 'Round your lips tightly (like kissing), then quickly open them. Similar to Chinese "w" in "wu".'
  },
  {
    id: 'j', ipa: '/j/', type: 'consonant', subtype: 'approximant', voiced: true,
    examples: ['yes', 'use', 'yellow'],
    exampleWord: 'yes',
    mouthTip: 'Raise the middle of your tongue close to the hard palate. Similar to the "y" sound in Chinese "ye". Note: this is written as "y" in English spelling but /j/ in IPA.'
  },

  // === VOWELS: Short ===
  {
    id: 'ɪ', ipa: '/ɪ/', type: 'vowel', subtype: 'short', voiced: true,
    examples: ['bit', 'fish', 'give'],
    exampleWord: 'bit',
    mouthTip: 'Tongue high and forward but relaxed (lower than "ee"). Short and quick. Like a lazy version of Chinese "yi".'
  },
  {
    id: 'e', ipa: '/e/', type: 'vowel', subtype: 'short', voiced: true,
    examples: ['bed', 'red', 'said'],
    exampleWord: 'bed',
    mouthTip: 'Tongue at mid height, mouth slightly open. Similar to Chinese "ei" but shorter and without the glide.'
  },
  {
    id: 'æ', ipa: '/æ/', type: 'vowel', subtype: 'short', voiced: true,
    examples: ['cat', 'bad', 'hand'],
    exampleWord: 'cat',
    mouthTip: 'Open your mouth wider than /e/. Spread your lips slightly. Push your tongue forward and down. This sound does NOT exist in Chinese — it\'s between "e" and "a".'
  },
  {
    id: 'ʌ', ipa: '/ʌ/', type: 'vowel', subtype: 'short', voiced: true,
    examples: ['cup', 'bus', 'love'],
    exampleWord: 'cup',
    mouthTip: 'Relax your mouth, open it slightly. Tongue is low and central. A short, quick "uh" sound.'
  },
  {
    id: 'ʊ', ipa: '/ʊ/', type: 'vowel', subtype: 'short', voiced: true,
    examples: ['put', 'book', 'good'],
    exampleWord: 'book',
    mouthTip: 'Round your lips loosely. Tongue high and pulled back but relaxed. Short and quick — not as tight as "oo".'
  },
  {
    id: 'ɒ', ipa: '/ɒ/', type: 'vowel', subtype: 'short', voiced: true,
    examples: ['hot', 'dog', 'stop'],
    exampleWord: 'hot',
    mouthTip: 'Open your mouth wide, round your lips slightly. Tongue low and pulled back. Short sound.'
  },
  {
    id: 'ə', ipa: '/ə/', type: 'vowel', subtype: 'short', voiced: true,
    examples: ['about', 'banana', 'the'],
    exampleWord: 'about',
    mouthTip: 'The most common English sound! Completely relax your mouth — neutral position. Very short and weak. Called "schwa". This appears in unstressed syllables.'
  },

  // === VOWELS: Long ===
  {
    id: 'iː', ipa: '/iː/', type: 'vowel', subtype: 'long', voiced: true,
    examples: ['see', 'team', 'beach'],
    exampleWord: 'see',
    mouthTip: 'Spread your lips wide (like smiling). Tongue high and forward. Hold the sound longer than /ɪ/. Similar to Chinese "yi" but longer.'
  },
  {
    id: 'ɑː', ipa: '/ɑː/', type: 'vowel', subtype: 'long', voiced: true,
    examples: ['car', 'father', 'heart'],
    exampleWord: 'car',
    mouthTip: 'Open your mouth wide. Tongue low and back. Hold it long. Like saying "aah" at the doctor.'
  },
  {
    id: 'ɔː', ipa: '/ɔː/', type: 'vowel', subtype: 'long', voiced: true,
    examples: ['four', 'door', 'law'],
    exampleWord: 'four',
    mouthTip: 'Round your lips into an "O" shape. Tongue mid-low and pulled back. Hold the sound.'
  },
  {
    id: 'ɜː', ipa: '/ɜː/', type: 'vowel', subtype: 'long', voiced: true,
    examples: ['bird', 'nurse', 'learn'],
    exampleWord: 'bird',
    mouthTip: 'Relax your lips (not spread, not rounded). Tongue in the center of your mouth. Hold it. This sound does NOT exist in Chinese — it\'s like a long "uh" with slight tension.'
  },
  {
    id: 'uː', ipa: '/uː/', type: 'vowel', subtype: 'long', voiced: true,
    examples: ['food', 'moon', 'blue'],
    exampleWord: 'food',
    mouthTip: 'Round your lips tightly. Tongue high and pulled back. Hold the sound. Similar to Chinese "wu" but with tighter lips.'
  },

  // === DIPHTHONGS ===
  {
    id: 'eɪ', ipa: '/eɪ/', type: 'diphthong', subtype: 'diphthong', voiced: true,
    examples: ['day', 'make', 'rain'],
    exampleWord: 'day',
    mouthTip: 'Start with /e/ (mouth slightly open), then glide to /ɪ/ (mouth closes slightly). Two sounds blended into one. Similar to Chinese "ei".'
  },
  {
    id: 'aɪ', ipa: '/aɪ/', type: 'diphthong', subtype: 'diphthong', voiced: true,
    examples: ['my', 'time', 'night'],
    exampleWord: 'my',
    mouthTip: 'Start with mouth wide open /a/, then glide up to /ɪ/. Your jaw moves up as you make this sound. Similar to Chinese "ai".'
  },
  {
    id: 'ɔɪ', ipa: '/ɔɪ/', type: 'diphthong', subtype: 'diphthong', voiced: true,
    examples: ['boy', 'coin', 'noise'],
    exampleWord: 'boy',
    mouthTip: 'Start with rounded lips /ɔ/, then glide to /ɪ/ with spread lips. Your lips change from round to spread.'
  },
  {
    id: 'aʊ', ipa: '/aʊ/', type: 'diphthong', subtype: 'diphthong', voiced: true,
    examples: ['now', 'house', 'brown'],
    exampleWord: 'now',
    mouthTip: 'Start with mouth wide open /a/, then glide to rounded /ʊ/. Your lips go from open to rounded. Similar to Chinese "ao".'
  },
  {
    id: 'əʊ', ipa: '/əʊ/', type: 'diphthong', subtype: 'diphthong', voiced: true,
    examples: ['go', 'home', 'show'],
    exampleWord: 'go',
    mouthTip: 'Start with relaxed /ə/, then glide to rounded /ʊ/. Your lips gradually round. This is the "oh" sound.'
  },
  {
    id: 'ɪə', ipa: '/ɪə/', type: 'diphthong', subtype: 'diphthong', voiced: true,
    examples: ['here', 'near', 'beer'],
    exampleWord: 'here',
    mouthTip: 'Start with /ɪ/ (tongue high, front), then glide to /ə/ (relax). Your tongue drops and moves back slightly.'
  },
  {
    id: 'eə', ipa: '/eə/', type: 'diphthong', subtype: 'diphthong', voiced: true,
    examples: ['air', 'care', 'there'],
    exampleWord: 'air',
    mouthTip: 'Start with /e/ (mid, front), then glide to /ə/ (relax). Mouth opens slightly more, then relaxes.'
  },
  {
    id: 'ʊə', ipa: '/ʊə/', type: 'diphthong', subtype: 'diphthong', voiced: true,
    examples: ['tour', 'pure', 'cure'],
    exampleWord: 'tour',
    mouthTip: 'Start with rounded /ʊ/, then glide to relaxed /ə/. Lips go from rounded to relaxed. This diphthong is becoming rare in modern English.'
  },
]

export const consonantSubgroups = [
  { label: 'Plosives', description: 'Air is completely blocked, then released', ids: ['p', 'b', 't', 'd', 'k', 'ɡ'] },
  { label: 'Fricatives', description: 'Air is pushed through a narrow gap', ids: ['f', 'v', 'θ', 'ð', 's', 'z', 'ʃ', 'ʒ', 'h'] },
  { label: 'Affricates', description: 'A plosive followed by a fricative', ids: ['tʃ', 'dʒ'] },
  { label: 'Nasals', description: 'Air flows through the nose', ids: ['m', 'n', 'ŋ'] },
  { label: 'Lateral', description: 'Air flows around the sides of the tongue', ids: ['l'] },
  { label: 'Approximants', description: 'Tongue gets close but doesn\'t touch', ids: ['r', 'w', 'j'] },
]

export const vowelSubgroups = [
  { label: 'Short Vowels', description: 'Quick, shorter sounds', ids: ['ɪ', 'e', 'æ', 'ʌ', 'ʊ', 'ɒ', 'ə'] },
  { label: 'Long Vowels', description: 'Held longer with a steady sound', ids: ['iː', 'ɑː', 'ɔː', 'ɜː', 'uː'] },
]

export const diphthongSubgroups = [
  { label: 'Diphthongs', description: 'Two vowel sounds gliding together', ids: ['eɪ', 'aɪ', 'ɔɪ', 'aʊ', 'əʊ', 'ɪə', 'eə', 'ʊə'] },
]

export function getPhonemeById(id) {
  return phonemes.find(p => p.id === id)
}
