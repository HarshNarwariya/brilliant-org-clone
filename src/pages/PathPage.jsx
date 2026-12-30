import gsap from 'gsap'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ChatPanel from '../components/ChatPanel'
import Header from '../components/Header'
import JourneyCompleteScreen from '../components/JourneyCompleteScreen'
import QuitConfirmDialog from '../components/QuitConfirmDialog'
import WidgetPanel from '../components/WidgetPanel'
import { useLesson } from '../engine/useLesson'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { animateLessonPanelsOut } from '../lib/journeyCompleteAnimation'
import { playNextStepSound } from '../lib/playNextStepSound'
import { playWidgetAnswerFeedback, stopWidgetAnswerFeedback } from '../lib/widgetAnswerFeedback'
import '../App.css'

export default function PathPage() {
  const navigate = useNavigate()
  const { pathId } = useParams()
  const [quitOpen, setQuitOpen] = useState(false)

  const contentRef = useRef(null)
  const sidebarRef = useRef(null)
  const headerRef = useRef(null)
  const exitTweenRef = useRef(null)

  const onAnswerFeedback = useCallback((variant) => {
    playWidgetAnswerFeedback(contentRef.current, variant)
  }, [])

  const lesson = useLesson(pathId, { onAnswerFeedback })

  useDocumentTitle(lesson.title || pathId)

  useEffect(() => () => stopWidgetAnswerFeedback(contentRef.current), [])

  useLayoutEffect(() => {
    if (lesson.phase !== 'exiting') return undefined

    exitTweenRef.current?.kill()
    exitTweenRef.current = animateLessonPanelsOut({
      header: headerRef.current,
      sidebar: sidebarRef.current,
      content: contentRef.current,
      onComplete: () => lesson.setPhase('complete'),
    })

    return () => {
      exitTweenRef.current?.kill()
      exitTweenRef.current = null
    }
  }, [lesson.phase, lesson.setPhase])

  useEffect(
    () => () => {
      exitTweenRef.current?.kill()
      gsap.killTweensOf([headerRef.current, sidebarRef.current, contentRef.current])
    },
    [],
  )

  const finishJourney = () => {
    lesson.stopSpeech()
    playNextStepSound()
    navigate('/')
  }

  const showChrome = lesson.phase !== 'complete'

  return (
    <div className="app">
      {lesson.phase === 'complete' ? (
        <JourneyCompleteScreen xp={lesson.xp} onContinue={finishJourney} />
      ) : null}

      <QuitConfirmDialog
        open={quitOpen}
        onCancel={() => setQuitOpen(false)}
        onQuit={() => {
          lesson.stopSpeech()
          setQuitOpen(false)
          navigate('/')
        }}
      />

      {showChrome ? (
        <Header
          ref={headerRef}
          currentStep={lesson.stepIndex}
          totalSteps={Math.max(lesson.stepCount, 1)}
          xp={lesson.xp}
          onClose={() => setQuitOpen(true)}
          onPrevious={lesson.goPrevious}
          onNext={lesson.goNext}
        />
      ) : null}

      {showChrome ? (
        <main
          className={[
            'app-main',
            lesson.phase === 'exiting' ? 'app-main--journey-exiting' : '',
          ]
            .filter(Boolean)
            .join(' ')}
        >
          <div className="app-main-panel">
            <aside ref={sidebarRef} className="app-sidebar" aria-label="Chat">
              <ChatPanel messages={lesson.chat} />
            </aside>
            <div ref={contentRef} className="app-content" aria-label="Lesson widget">
              <WidgetPanel
                widget={lesson.widget}
                stepDirection={lesson.stepDirection}
                stepIndex={lesson.stepIndex}
                hasNextStep={!lesson.journeyLast && lesson.stepIndex < lesson.lastIndex}
                onWidgetEvent={lesson.handleWidgetEvent}
                onWidgetDispatch={lesson.bindWidgetDispatch}
              />
            </div>
          </div>
        </main>
      ) : null}
    </div>
  )
}