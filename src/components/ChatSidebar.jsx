import { MessageSquare, Mic } from 'lucide-react'
import gsap from 'gsap'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { animateChatSidebar } from '../lib/chatSidebarAnimation'
import ChatPanel from './ChatPanel'
import './ChatSidebar.css'

function latestTutorMessage(messages) {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i]?.role === 'tutor') return messages[i]
  }
  return messages[messages.length - 1] ?? null
}

export default function ChatSidebar({ messages = [], sidebarRef }) {
  const [collapsed, setCollapsed] = useState(false)
  const [animating, setAnimating] = useState(false)

  const shellRef = useRef(null)
  const fullPanelRef = useRef(null)
  const dockRef = useRef(null)

  const latestMsg = useMemo(() => latestTutorMessage(messages), [messages])
  const lastPreviewIdRef = useRef(null)

  useEffect(
    () => () => {
      gsap.killTweensOf([
        shellRef.current,
        fullPanelRef.current,
        dockRef.current,
      ])
    },
    [],
  )

  useLayoutEffect(() => {
    if (!collapsed || !latestMsg?.id) return
    const preview = dockRef.current?.querySelector('.chat-dock__preview')
    if (!preview || lastPreviewIdRef.current === latestMsg.id) return
    lastPreviewIdRef.current = latestMsg.id
    gsap.fromTo(
      preview,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out' },
    )
  }, [collapsed, latestMsg?.id])

  function runAnimation(collapsing, onComplete) {
    animateChatSidebar({
      collapsing,
      shell: shellRef.current,
      fullPanel: fullPanelRef.current,
      dock: dockRef.current,
      onComplete,
    })
  }

  function toggle() {
    if (animating) return

    const nextCollapsed = !collapsed
    setAnimating(true)

    if (nextCollapsed) {
      requestAnimationFrame(() => {
        runAnimation(true, () => {
          setCollapsed(true)
          setAnimating(false)
        })
      })
      return
    }

    setCollapsed(false)
    requestAnimationFrame(() => {
      runAnimation(false, () => setAnimating(false))
    })
  }

  const showDock = collapsed || animating

  return (
    <>
      <div
        ref={shellRef}
        className={[
          'app-sidebar-shell',
          collapsed ? 'app-sidebar-shell--collapsed' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <aside ref={sidebarRef} className="app-sidebar" aria-label="Chat">
          <div ref={fullPanelRef} className="chat-sidebar__panel">
            <ChatPanel messages={messages} />
          </div>
        </aside>
        <button
          type="button"
          className="chat-rail-toggle"
          onClick={toggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Open chat' : 'Collapse chat'}
          disabled={animating}
        >
          <span className="chat-rail-toggle__line" aria-hidden="true" />
        </button>
      </div>

      <div
        ref={dockRef}
        className={[
          'chat-dock',
          showDock ? 'chat-dock--mounted' : '',
          collapsed ? 'chat-dock--visible' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-hidden={!collapsed}
      >
        {latestMsg ? (
          <button
            type="button"
            className="chat-dock__preview"
            onClick={toggle}
            aria-label="Open chat"
          >
            <span className="chat-bubble">
              <span className="chat-text-idle">{latestMsg.text}</span>
            </span>
          </button>
        ) : null}
        <div className="chat-dock__bar">
          <button
            type="button"
            className="chat-dock__segment chat-dock__expand"
            onClick={toggle}
            aria-label="Open chat"
          >
            <MessageSquare size={18} strokeWidth={2} />
          </button>
          <button
            type="button"
            className="chat-dock__segment chat-dock__mic"
            aria-label="Voice input"
          >
            <Mic size={18} strokeWidth={2} />
          </button>
        </div>
      </div>
    </>
  )
}