import { playSound } from './playSound'
import { WRONG_ANSWER_SOUND } from './soundManifest'

export function playWrongAnswerSound() {
  playSound(WRONG_ANSWER_SOUND)
}