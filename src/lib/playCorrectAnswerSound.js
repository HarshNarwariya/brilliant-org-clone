import { playSound } from './playSound'
import { CORRECT_ANSWER_SOUND } from './soundManifest'

export function playCorrectAnswerSound() {
  playSound(CORRECT_ANSWER_SOUND)
}