import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BotAvatar, Icon } from '../components/Icon'
import { BackButton } from '../components/common'
import { useStore } from '../lib/store'
import { askAssistant, greeting, quickPrompts, type BotReply } from '../lib/assistant'
import { placeById, routes } from '../data/content'

type Msg = { from: 'me'; text: string } | ({ from: 'bot' } & BotReply)

function RouteCard({ routeKey }: { routeKey: string }) {
  const { state, update, toast } = useStore()
  const r = routes[routeKey]
  const saved = state.savedRoutes.includes(routeKey)
  return (
    <div className="route-msg">
      <h4>{r.title}</h4>
      <div className="muted" style={{ fontSize: 13 }}>{r.time} · {r.walk} пешком · с учётом ваших интересов</div>
      <ol className="stops">
        {r.stops.map((s, i) => {
          const p = placeById(s)!
          return <li key={s}><span className="n">{i + 1}</span><Link className="grow" to={`/place/${s}`}>{p.name}</Link><small className="muted">{p.type}</small></li>
        })}
      </ol>
      <div className="row">
        <Link className="btn grow" to={`/map?route=${routeKey}`}>На карте <Icon name="arrowRight" size={18} /></Link>
        <button className="btn soft" disabled={saved} onClick={() => { update({ savedRoutes: [...state.savedRoutes, routeKey] }); toast('Маршрут сохранён в профиль') }}>
          {saved ? 'Сохранён' : 'Сохранить'}
        </button>
      </div>
    </div>
  )
}

export default function Assistant() {
  const [params] = useSearchParams()
  const place = placeById(params.get('place') ?? undefined)
  const { state, update, toast } = useStore()
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'bot', kind: 'text', text: greeting(place) }])
  const [typing, setTyping] = useState(false)
  const [input, setInput] = useState('')
  const chatRef = useRef<HTMLDivElement>(null)
  const alive = useRef(true)

  useEffect(() => () => { alive.current = false }, [])
  useEffect(() => { chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' }) }, [msgs, typing])

  const send = async (text: string) => {
    if (!text.trim() || typing) return
    setMsgs((m) => [...m, { from: 'me', text }])
    setInput('')
    setTyping(true)
    const res = await askAssistant(text, { place, level: state.level, interests: state.interests })
    if (!alive.current) return
    if (res.setLevel) update({ level: res.setLevel })
    setTyping(false)
    setMsgs((m) => [...m, ...res.replies.map((r) => ({ from: 'bot' as const, ...r }))])
  }

  const voice = () => {
    const w = window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any }
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition
    if (!SR) return toast('Голосовой ввод не поддерживается в этом браузере')
    const r = new SR()
    r.lang = 'ru-RU'
    r.onresult = (e: any) => send(e.results[0][0].transcript)
    r.start()
    toast('Говорите…')
  }

  return (
    <div className="chat-layout">
      <div className="chat-head">
        <BackButton className="icon-btn flat" />
        <BotAvatar size={40} />
        <div className="grow"><b>ИИ-помощник</b><span className="beta">БЕТА</span><small>● онлайн</small></div>
      </div>
      <div className="chat" ref={chatRef}>
        {msgs.map((m, i) => {
          if (m.from === 'me') return <div key={i} className="msg me">{m.text}</div>
          if (m.kind === 'route') return (
            <div key={i} style={{ display: 'contents' }}>
              <div className="msg bot">{m.intro}</div>
              <RouteCard routeKey={m.routeKey} />
            </div>
          )
          return (
            <div key={i} className="msg bot">
              {m.text}
              {m.link && <><br /><br /><Link className="pink" to={m.link.to}>{m.link.label}</Link></>}
            </div>
          )
        })}
        {typing && <div className="msg bot typing"><span /><span /><span /></div>}
      </div>
      {msgs.length === 1 && (
        <div className="quick">{quickPrompts(place).map((q) => <button key={q} className="chip" onClick={() => send(q)}>{q}</button>)}</div>
      )}
      <form className="composer" onSubmit={(e) => { e.preventDefault(); send(input) }}>
        <button type="button" className="icon-btn flat" onClick={voice} aria-label="Голосовой ввод"><Icon name="mic" /></button>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Спросите о выставке или маршруте…" />
        <button className="send" aria-label="Отправить"><Icon name="send" size={20} /></button>
      </form>
    </div>
  )
}
