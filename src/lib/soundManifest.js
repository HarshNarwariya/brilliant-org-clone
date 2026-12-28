import { getWidgetHostOrigin } from './widgetHost'

export const WRONG_ANSWER_SOUND = 'error_006.ogg'
export const CORRECT_ANSWER_SOUND = 'click_004.ogg'
export const NEXT_STEP_SOUND = 'click_002.ogg'
export const COIN_UPDATING_SOUND = 'coin-updating.ogg'

export function getSoundCdnBase() {
  const configured = import.meta.env.VITE_SOUND_CDN_BASE
  if (typeof configured === 'string' && configured.trim()) {
    return configured.trim().replace(/\/$/, '')
  }
  return `${getWidgetHostOrigin()}/sounds`
}

export function getSoundUrl(filename) {
  const name = String(filename).replace(/^\//, '')
  return `${getSoundCdnBase()}/${name}`
}