import { getWidgetHostOrigin } from './widgetHost'

export function getTtsApiUrl() {
  const configured = import.meta.env.VITE_TTS_API_URL
  if (typeof configured === 'string' && configured.trim()) {
    return configured.trim()
  }
  return `${getWidgetHostOrigin()}/api/tts`
}

export async function fetchSpeechAudio(text, { signal } = {}) {
  const trimmed = text?.trim()
  if (!trimmed) {
    throw new Error('No text to speak')
  }

  const res = await fetch(getTtsApiUrl(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({ text: trimmed }),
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