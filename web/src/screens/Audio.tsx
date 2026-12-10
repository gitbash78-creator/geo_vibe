import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { BotAvatar, Icon } from '../components/Icon'
import { BackButton, FavButton } from '../components/common'
import { useStore } from '../lib/store'
import { levelNames, placeById, type Level } from '../data/content'

// Демо-аудиогид: озвучка через Web Speech API (ru-RU). В MVP — заранее записанные/синтезированные файлы.
const levelToast: Record<Level, string> = {
  kid: 'Подача для ребёнка: проще и с заданиями',
  tourist: 'Подача для туриста',
  expert: 'Подача для знатока: больше контекста',
}
const bars = Array.from({ length: 48 }, (_, i) => 20 + Math.abs(Math.sin(i * 1.7) * 60 + Math.cos(i * 0.6) * 20))

export default function Audio() {
  const { id } = useParams()
  const nav = useNavigate()
  const { state, toast } = useStore()
  const p = placeById(id)
  const [level, setLevel] = useState<Level>(state.level)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const timer = useRef<number | undefined>(undefined)
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined

  const text = p?.audio?.levels[level] ?? ''
  const words = useMemo(() => text.split(' '), [text])

  const stop = () => { setPlaying(false); clearInterval(timer.current); synth?.cancel() }

  const play = (lv: Level = level) => {
    if (!p?.audio) return
    setPlaying(true)
    if (synth) {
      synth.cancel()
      const u = new SpeechSynthesisUtterance(p.audio.levels[lv])
      u.lang = 'ru-RU'
      const ru = synth.getVoices().find((v) => v.lang.startsWith('ru'))
      if (ru) u.voice = ru
      u.onend = () => { setPlaying(false); clearInterval(timer.current); setProgress((x) => Math.max(x, 1 / 6)) }
      synth.speak(u)
    }
    clearInterval(timer.current)
    timer.current = window.setInterval(() => setProgress((x) => Math.min(1, x + 1 / 900)), 100)
  }

  useEffect(() => stop, []) // остановить при уходе со страницы
  if (!p?.audio) return <Navigate to="/home" replace />

  const total = parseInt(p.audio.duration, 10) * 60
  const sec = Math.round(progress * total)
  const done = Math.round(progress * bars.length)
  const spoken = Math.min(words.length, Math.round(progress * 6 * words.length))

  const changeLevel = (lv: Level) => {
    setLevel(lv); setProgress(0); toast(levelToast[lv])
    if (playing) play(lv)
  }

  return (
    <div className="screen">
      <div className={`player ${playing ? 'playing' : ''}`}>
        <div className="row between">
          <BackButton />
          <span className="badge"><Icon name="headphones" size={14} /> Аудиогид</span>
          <FavButton id={p.id} />
        </div>
        <div className="player-body">
        <div className="cover"><img src={p.exhibition?.img || p.img} alt="" /></div>
        <div className="player-main">
        <h2 className="serif" style={{ margin: '18px 0 0', fontSize: 24 }}>{p.audio.title}</h2>
        <div className="muted" style={{ fontSize: 14, marginTop: 2 }}>{p.name} · точка 1 из {p.audio.stops}</div>

        <div className="seg" style={{ margin: '16px 0 0' }}>
          {(Object.keys(levelNames) as Level[]).map((k) => (
            <button key={k} className={k === level ? 'on' : ''} onClick={() => changeLevel(k)}>{k === 'kid' ? 'Ребёнок' : levelNames[k]}</button>
          ))}
        </div>

        <div className="wave">{bars.map((h, i) => <i key={i} className={i < done ? 'done' : ''} style={{ height: `${h}%` }} />)}</div>
        <div className="row between muted" style={{ fontSize: 12, marginTop: 4 }}>
          <span>{Math.floor(sec / 60)}:{String(sec % 60).padStart(2, '0')}</span><span>{p.audio.duration.replace(' мин', ':00')}</span>
        </div>

        <div className="controls">
          <button onClick={() => { setProgress(0); if (playing) play() }} aria-label="С начала"><Icon name="rewind" size={26} /></button>
          <button className="main" onClick={() => (playing ? stop() : play())} aria-label={playing ? 'Пауза' : 'Играть'}>
            <Icon name={playing ? 'pause' : 'play'} size={30} />
          </button>
          <button onClick={() => { stop(); toast('Следующая точка — в полной версии') }} aria-label="Дальше"><Icon name="forward" size={26} /></button>
        </div>

        <div className="transcript">
          <b className="transcript-title">Текст</b>
          <p style={{ margin: '6px 0 0' }}>
            {progress > 0 ? <><span className="hl">{words.slice(0, spoken).join(' ')}</span> {words.slice(spoken).join(' ')}</> : text}
          </p>
        </div>
        <button className="ask-ai" style={{ marginTop: 14 }} onClick={() => nav(`/assistant?place=${p.id}`)}>
          <BotAvatar size={36} /><span className="grow">Задать уточняющий вопрос гиду</span><Icon name="chevronRight" size={20} />
        </button>
        </div>
        </div>
      </div>
    </div>
  )
}
