import { playSound } from './playSound'
import { COIN_UPDATING_SOUND } from './soundManifest'

export function playCoinUpdatingSound() {
  playSound(COIN_UPDATING_SOUND)
}