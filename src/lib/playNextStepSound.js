import { playSound } from './playSound'
import { NEXT_STEP_SOUND } from './soundManifest'

export function playNextStepSound() {
  playSound(NEXT_STEP_SOUND)
}