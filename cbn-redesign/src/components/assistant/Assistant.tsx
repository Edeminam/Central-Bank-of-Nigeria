import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { useIndicators, type Indicator } from '../../data/useCbnData'
import { answer, WELCOME, type Reply } from './engine'
import { prefersReducedMotion } from '../../motion'

type Message = { id: number; from: 'user' | 'bot'; text?: string; reply?: Reply }

const STORE = 'cbn-assistant'
const LONG = 520

/** Fetches the key indicators only once the assistant has been opened. */
function IndicatorFeed({ into }: { into: (i: Indicator[]) => void }) {
  const indicators = useIndicators()
  useEffect(() => {
    into(indicators)
  }, [indicators, into])
  return null
}

function restore(): Message[] {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE) ?? 'null')
    if (Array.isArray(saved) && saved.length) return saved
  } catch {
    /* ignore */
  }
  return [{ id: 0, from: 'bot', reply: WELCOME }]
}

const ChatIcon = () => (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 12a8.5 8.5 0 0 1-12.3 7.6L3 21l1.4-5.2A8.5 8.5 0 1 1 21 12z" />
    <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" strokeWidth="2.6" />
  </svg>
)
const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)
const SendIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)
const RefreshIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5" />
  </svg>
)

export default function Assistant() {
  const [open, setOpen] = useState(false)
  const [used, setUsed] = useState(false)
  const [messages, setMessages] = useState<Message[]>(restore)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [expanded, setExpanded] = useState<Record<number, boolean>>({})
  const indicators = useRef<Indicator[]>([])
  const logRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const launcherRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const panelId = useId()
  const setIndicators = useCallback((i: Indicator[]) => {
    indicators.current = i
  }, [])

  useEffect(() => {
    sessionStorage.setItem(STORE, JSON.stringify(messages.slice(-40)))
  }, [messages])

  useEffect(() => {
    document.documentElement.classList.toggle('assistant-open', open)
    if (open) {
      // On touch screens, focus the panel rather than the field so the keyboard doesn't cover the conversation.
      const touch = window.matchMedia('(pointer: coarse)').matches
      requestAnimationFrame(() => (touch ? panelRef.current : inputRef.current)?.focus({ preventScroll: true }))
    }
  }, [open])

  const openPanel = () => {
    setUsed(true)
    setOpen(true)
  }
  // On phones and short screens the panel covers the page: close it when a link inside is followed.
  const onPanelClick = (e: MouseEvent<HTMLElement>) => {
    const link = (e.target as HTMLElement).closest('a[href]')
    if (link && !link.getAttribute('href')!.startsWith('http') && window.matchMedia('(max-width: 640px), (max-height: 520px)').matches) setOpen(false)
  }

  useEffect(() => {
    const log = logRef.current
    if (log) log.scrollTo({ top: log.scrollHeight, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [messages, busy, open])

  const close = () => {
    setOpen(false)
    requestAnimationFrame(() => launcherRef.current?.focus())
  }

  const ask = async (q: string) => {
    const question = q.trim()
    if (!question || busy) return
    setDraft('')
    setMessages((m) => [...m, { id: Date.now(), from: 'user', text: question }])
    setBusy(true)
    const started = performance.now()
    let reply: Reply
    try {
      reply = await answer(question, indicators.current)
    } catch {
      reply = { text: 'Sorry, something went wrong. Please try again.' }
    }
    const wait = prefersReducedMotion() ? 0 : Math.max(0, 450 - (performance.now() - started))
    window.setTimeout(() => {
      setMessages((m) => [...m, { id: Date.now() + 1, from: 'bot', reply }])
      setBusy(false)
    }, wait)
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    ask(draft)
  }
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      ask(draft)
    }
  }
  const restart = () => {
    setMessages([{ id: Date.now(), from: 'bot', reply: WELCOME }])
    setExpanded({})
    inputRef.current?.focus()
  }

  const renderReply = (msg: Message, latest: boolean) => {
    const r = msg.reply!
    const long = r.quote && r.quote.text.length > LONG
    const isOpen = expanded[msg.id]
    return (
      <>
        {r.text && <p className="cba-msg__text">{r.text}</p>}
        {r.quote && (
          <figure className="cba-quote">
            {r.quote.title && <p className="cba-quote__q">{r.quote.title}</p>}
            <blockquote className={'cba-quote__a' + (long && !isOpen ? ' is-clamped' : '')}>{r.quote.text}</blockquote>
            {long && (
              <button type="button" className="cba-more" aria-expanded={!!isOpen} onClick={() => setExpanded((x) => ({ ...x, [msg.id]: !isOpen }))}>
                {isOpen ? 'Show less' : 'Show full answer'}
              </button>
            )}
            <figcaption>
              Source:{' '}
              {r.quote.sourceTo ? <Link to={r.quote.sourceTo}>{r.quote.source}</Link> : r.quote.source}
            </figcaption>
          </figure>
        )}
        {r.facts && (
          <dl className="cba-facts">
            {r.facts.map((f) => (
              <div key={f.label + f.value} className="cba-fact">
                <dt>{f.label}</dt>
                <dd>
                  {f.href ? (
                    <a href={f.href} {...(f.href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
                      {f.value}
                    </a>
                  ) : (
                    f.value
                  )}
                  {f.note && <span>{f.note}</span>}
                </dd>
              </div>
            ))}
          </dl>
        )}
        {r.links && r.links.length > 0 && (
          <ul className="cba-links">
            {r.links.map((l) => (
              <li key={l.to}>
                {l.external ? (
                  <a href={l.to} target="_blank" rel="noreferrer">{l.label}</a>
                ) : (
                  <Link to={l.to}>{l.label}</Link>
                )}
              </li>
            ))}
          </ul>
        )}
        {latest && r.suggestions && r.suggestions.length > 0 && (
          <div className="cba-suggest" role="group" aria-label="Suggested questions">
            {r.suggestions.map((s) => (
              <button key={s} type="button" className="cba-chip" onClick={() => ask(s)} disabled={busy}>
                {s}
              </button>
            ))}
          </div>
        )}
      </>
    )
  }

  const lastBot = [...messages].reverse().find((m) => m.from === 'bot')?.id

  return (
    <div className={'cba' + (open ? ' is-open' : '')}>
      {used && <IndicatorFeed into={setIndicators} />}

      <section
        id={panelId}
        ref={panelRef}
        tabIndex={-1}
        className="cba-panel"
        role="dialog"
        aria-modal="false"
        aria-labelledby={`${panelId}-title`}
        hidden={!open}
        onKeyDown={(e) => e.key === 'Escape' && close()}
        onClick={onPanelClick}
      >
        <header className="cba-head">
          <span className="cba-head__crest"><img src="/assets/cbn-logo.png" alt="" width="30" height="32" /></span>
          <div className="cba-head__text">
            <h2 id={`${panelId}-title`}>CBN Assistant</h2>
            <p><span className="cba-dot" aria-hidden="true" /> Official CBN information</p>
          </div>
          <button type="button" className="cba-icon-btn" onClick={restart} aria-label="Start a new conversation" title="New conversation">
            <RefreshIcon />
          </button>
          <button type="button" className="cba-icon-btn" onClick={close} aria-label="Close the assistant" title="Close">
            <CloseIcon />
          </button>
        </header>

        <div ref={logRef} className="cba-log" role="log" aria-live="polite" aria-relevant="additions">
          {messages.map((m) => (
            <div key={m.id} className={'cba-msg cba-msg--' + m.from}>
              {m.from === 'bot' && <span className="cba-msg__avatar" aria-hidden="true"><img src="/assets/cbn-logo.png" alt="" width="18" height="19" /></span>}
              <div className="cba-msg__bubble">
                <span className="sr-only">{m.from === 'bot' ? 'Assistant:' : 'You:'} </span>
                {m.from === 'user' ? <p className="cba-msg__text">{m.text}</p> : renderReply(m, m.id === lastBot && !busy)}
              </div>
            </div>
          ))}
          {busy && (
            <div className="cba-msg cba-msg--bot">
              <span className="cba-msg__avatar" aria-hidden="true"><img src="/assets/cbn-logo.png" alt="" width="18" height="19" /></span>
              <div className="cba-msg__bubble cba-typing" aria-label="The assistant is typing">
                <i /><i /><i />
              </div>
            </div>
          )}
        </div>

        <form className="cba-form" onSubmit={onSubmit}>
          <label htmlFor={`${panelId}-input`} className="sr-only">Ask a question</label>
          <textarea
            id={`${panelId}-input`}
            ref={inputRef}
            rows={1}
            value={draft}
            maxLength={300}
            placeholder="Ask about rates, policies, the Naira…"
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKey}
          />
          <button type="submit" className="cba-send" disabled={!draft.trim() || busy} aria-label="Send">
            <SendIcon />
          </button>
        </form>
        <p className="cba-note">Automated answers. Never share your PIN, password, BVN or account details here.</p>
      </section>

      <button
        ref={launcherRef}
        type="button"
        className="cba-launcher"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? 'Close the CBN Assistant' : 'Open the CBN Assistant'}
        onClick={() => (open ? close() : openPanel())}
      >
        <span className="cba-launcher__icon">{open ? <CloseIcon /> : <ChatIcon />}</span>
        <span className="cba-launcher__label">Ask CBN</span>
      </button>
    </div>
  )
}
