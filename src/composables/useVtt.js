/**
 * Parse a WebVTT string into an array of cue objects:
 * { start: number (seconds), end: number (seconds), text: string }
 */
export function parseVtt(raw) {
  const cues = []
  const blocks = raw.replace(/\r\n/g, '\n').split(/\n\n+/)

  for (const block of blocks) {
    const lines = block.trim().split('\n')
    // find the timestamp line
    const tsIdx = lines.findIndex(l => l.includes('-->'))
    if (tsIdx === -1) continue

    const [startStr, endStr] = lines[tsIdx].split('-->')
    const start = parseTimestamp(startStr.trim())
    const end   = parseTimestamp(endStr.trim())
    const text  = lines.slice(tsIdx + 1).join(' ').trim()

    if (text) cues.push({ start, end, text })
  }

  return cues
}

function parseTimestamp(ts) {
  // supports mm:ss.mmm and hh:mm:ss.mmm
  const parts = ts.split(':').map(Number)
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1]
  }
  return parts[0] * 3600 + parts[1] * 60 + parts[2]
}
