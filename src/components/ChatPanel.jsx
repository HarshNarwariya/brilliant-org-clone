import gsap from 'gsap'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Mic } from 'lucide-react'
import './ChatPanel.css'

const SCROLL_STICK_THRESHOLD_PX = 48

function isNearBottom(element) {
  const { scrollTop, scrollHeight, clientHeight } = element
  return scrollHeight - scrollTop - clientHeight <= SCROLL_STICK_THRESHOLD_PX
}

export default function ChatPanel({ messages = [], onSendMessage }) {
  const [draft, setDraft] = useState('')
  const scrollRef = useRef(null)
  const stickToBottomRef = useRef(true)
  const endRef = useRef(null)
  const messageRefs = useRef(new Map())
  const seenMessageIdsRef = useRef(new Set())

  const { latestTutorId, latestUserId } = useMemo(() => {
    let latestTutor = null
    let latestUser = null
    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i]
      if (!latestTutor && msg.role === 'tutor') latestTutor = msg.id
      if (!latestUser && msg.role === 'user') latestUser = msg.id
      if (latestTutor && latestUser) break
    }
    return { latestTutorId: latestTutor, latestUserId: latestUser }
  }, [messages])

  function scrollToLatest(behavior = 'auto') {
    endRef.current?.scrollIntoView({ block: 'end', behavior })
  }

  function handleMessagesScroll() {
    const el = scrollRef.current
    if (!el) return
    stickToBottomRef.current = isNearBottom(el)
  }

  useLayoutEffect(() => {
    messages.forEach((msg) => {
      if (seenMessageIdsRef.current.has(msg.id)) return
      const el = messageRefs.current.get(msg.id)
      if (el) {
        gsap.fromTo(
          el,
          { opacity: 0, y: 16, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.42,
            ease: 'power2.out',
            clearProps: 'transform',
          },
        )
      }
      seenMessageIdsRef.current.add(msg.id)
    })
  }, [messages])

  useEffect(() => {
    if (stickToBottomRef.current) {
      scrollToLatest()
    }
  }, [messages])

  useEffect(() => {
    stickToBottomRef.current = true
    scrollToLatest()
  }, [])

  function handleSubmit(e) {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return

    onSendMessage?.(text)
    setDraft('')
    stickToBottomRef.current = true
  }

  function setMessageRef(id, node) {
    if (node) {
      messageRefs.current.set(id, node)
    } else {
      messageRefs.current.delete(id)
    }
  }

  return (
    <div className="chat-panel">
      <div className="chat-messages-viewport">
        <div
          ref={scrollRef}
          className="chat-messages-scroll"
          onScroll={handleMessagesScroll}
        >
          <ul className="chat-messages" aria-label="Chat messages">
            {messages.map((msg) => {
              const isLatest =
                msg.role === 'tutor'
                  ? msg.id === latestTutorId
                  : msg.id === latestUserId

              return (
                <li
                  key={msg.id}
                  ref={(node) => setMessageRef(msg.id, node)}
                  className={[
                    'chat-message',
                    `chat-message--${msg.role}`,
                    isLatest ? 'chat-message--current' : 'chat-message--past',
                    msg.tone === 'highlight' ? 'chat-message--highlight' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <div className="chat-bubble">
                    <span className="chat-text-idle">{msg.text}</span>
                  </div>
                </li>
              )
            })}
          </ul>
          <div ref={endRef} className="chat-messages-end" aria-hidden="true" />
        </div>
      </div>

      <div className="chat-composer">
        <form className="chat-input-row" onSubmit={handleSubmit}>
          <input
            type="text"
            className="chat-input"
            placeholder="How can I help?"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label="Message"
          />
          <button type="button" className="chat-mic" aria-label="Voice input">
            <Mic size={18} strokeWidth={2} />
          </button>
        </form>
        <p className="chat-hints">
          <span>
            to type <kbd>/</kbd>
          </span>
          <span className="chat-hints-sep" aria-hidden="true">
            ·
          </span>
          <span>
            for voice <kbd>v</kbd>
          </span>
        </p>
      </div>
    </div>
  )
}