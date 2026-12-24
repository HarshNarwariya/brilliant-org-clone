export async function fetchSpeechAudio(text, { signal } = {}) {
  const trimmed = text?.trim()
  if (!trimmed) {
    throw new Error('No text to speak')
  }

  const res = await fetch('/api/tts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text: trimmed,
      model_id: 'eleven_turbo_v2_5',
    }),
    signal,
  })

  if (!res.ok) {
    const detail = await res.text().catch(() => '')
    throw new Error(detail || `TTS request failed (${res.status})`)
  }

  return res.blob()
}

export function playSpeechBlob(blob) {
  const url = URL.createObjectURL(blob)
  const audio = new Audio(url)

  const cleanup = () => URL.revokeObjectURL(url)

  audio.addEventListener('ended', cleanup, { once: true })
  audio.addEventListener('error', cleanup, { once: true })

  return audio
}