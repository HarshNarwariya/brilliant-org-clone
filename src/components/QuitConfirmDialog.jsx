import gsap from 'gsap'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { playSound } from '../lib/playSound'
import { NEXT_STEP_SOUND } from '../lib/soundManifest'
import './QuitConfirmDialog.css'

function playButtonClick() {
  playSound(NEXT_STEP_SOUND)
}

export default function QuitConfirmDialog({ open, onCancel, onQuit }) {
  const [visible, setVisible] = useState(false)
  const backdropRef = useRef(null)
  const dialogRef = useRef(null)

  useEffect(() => {
    if (open) {
      setVisible(true)
    } else {
      setVisible(false)
    }
  }, [open])

  useLayoutEffect(() => {
    if (!visible || !open) return

    const backdrop = backdropRef.current
    const dialog = dialogRef.current
    if (!backdrop || !dialog) return

    gsap.killTweensOf([backdrop, dialog])
    gsap.set(backdrop, { opacity: 0 })
    gsap.set(dialog, { opacity: 0, scale: 0.92, y: 12 })

    gsap.to(backdrop, { opacity: 1, duration: 0.22, ease: 'power2.out' })
    gsap.to(dialog, {
      opacity: 1,
      scale: 1,
      y: 0,
      duration: 0.32,
      ease: 'power2.out',
      delay: 0.05,
    })
  }, [visible, open])

  function handleKeepLearning() {
    playButtonClick()
    setVisible(false)
    onCancel?.()
  }

  function handleQuit() {
    playButtonClick()
    setVisible(false)
    onQuit?.()
  }

  if (!visible) return null

  return (
    <div ref={backdropRef} className="quit-dialog__backdrop" onClick={handleKeepLearning}>
      <div
        ref={dialogRef}
        className="quit-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quit-dialog-title"
        aria-describedby="quit-dialog-desc"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="quit-dialog-title" className="quit-dialog__title">
          Are you sure?
        </h2>
        <p id="quit-dialog-desc" className="quit-dialog__desc">
          If you quit, you will lose your progress and XP.
        </p>
        <div className="quit-dialog__actions">
          <button
            type="button"
            className="quit-dialog__btn quit-dialog__btn--keep"
            onClick={handleKeepLearning}
          >
            Keep learning
          </button>
          <button
            type="button"
            className="quit-dialog__btn quit-dialog__btn--quit"
            onClick={handleQuit}
          >
            Quit
          </button>
        </div>
      </div>
    </div>
  )
}