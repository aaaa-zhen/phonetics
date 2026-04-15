import { Router } from 'express'
import OpenAI from 'openai'

const router = Router()
const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1',
})

const SYSTEM_PROMPT = `You are a phonetics expert. Given an English word, return a JSON object with:
{
  "word": "the word",
  "ipa": "/full IPA transcription/",
  "syllables": ["syl", "la", "bles"],
  "stress": [0, 1, 0],
  "segments": [
    { "letters": "th", "ipa": "θ", "sound": "voiceless dental fricative" }
  ]
}

Rules:
- stress: 0=unstressed, 1=primary stress, 2=secondary stress
- segments: map each group of letters to their IPA sound
- Use standard British English (RP) IPA notation
- Only return valid JSON, no markdown, no explanation`

router.post('/', async (req, res) => {
  try {
    const { word } = req.body
    if (!word) {
      return res.status(400).json({ error: 'word is required' })
    }

    const completion = await openai.chat.completions.create({
      model: 'openai/gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: word.trim().toLowerCase() }
      ],
      temperature: 0.1,
    })

    const content = completion.choices[0].message.content
    const data = JSON.parse(content)
    res.json(data)
  } catch (err) {
    console.error('Phonetics error:', err.message)
    res.status(500).json({ error: 'Phonetics lookup failed' })
  }
})

export default router
