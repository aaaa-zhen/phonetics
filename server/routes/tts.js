import { Router } from 'express'
import OpenAI from 'openai'

const router = Router()
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

router.post('/', async (req, res) => {
  try {
    const { text, voice = 'alloy' } = req.body
    if (!text) {
      return res.status(400).json({ error: 'text is required' })
    }

    const response = await openai.audio.speech.create({
      model: 'tts-1',
      voice,
      input: text,
    })

    const buffer = Buffer.from(await response.arrayBuffer())
    res.set('Content-Type', 'audio/mpeg')
    res.send(buffer)
  } catch (err) {
    console.error('TTS error:', err.message)
    res.status(500).json({ error: 'TTS generation failed' })
  }
})

export default router
