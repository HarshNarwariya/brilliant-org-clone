import { getSoundUrl } from './soundManifest'

const audioByUrl = new Map()

export function playSound(filename) {
  const url = getSoundUrl(filename)

  let audio = audioByUrl.get(url)
  if (!audio) {
    audio = new Audio(url)
    audioByUrl.set(url, audio)
  }

  audio.currentTime = 0
  audio.play().catch((err) => {
    console.warn(`Sound failed to play (${filename}):`, err)
  })
}