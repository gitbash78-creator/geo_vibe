import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { BotAvatar, Icon } from '../components/Icon'
import { BackButton, FavButton } from '../components/common'
import { useStore } from '../lib/store'
import { levelNames, placeById, type Level } from '../data/content'

// Аудиогид: если для уровня есть записанный файл (audio.files) — играем его через <audio>,
// иначе читаем текст встроенным синтезатором речи (Web Speech API, ru-RU).
const levelToast: Record<Level, string> = {
  kid: 'Подача для ребёнка: проще и с заданиями',
  tourist: 'Подача для туриста',
  expert: 'Подача для знатока: больше контекста',
}
const bars = Array.from({ length: 48 }, (_, i) => 20 + Math.abs(Math.sin(i * 1.7) * 60 + Math.cos(i * 0.6) * 20))
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function Audio() {
  const { id } = useParams()
  const nav = useNavigate()
  const { state, toast } = useStore()
  const p = placeById(id)
  const [level, setLevel] = useState<Level>(state.level)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0) // 0..1
  const [duration, setDuration] = useState(0) // сек, для файла — реальная
  const audioRef = useRef<HTMLAudioElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const autoPlay = useRef(false) // запустить новый файл после смены уровня
  const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined

  const file = p?.audio?.files?.[level]
  const text = p?.audio?.levels[level] ?? ''
  const paragraphs = useMemo(() => text.split('\n\n').map((par) => par.split(' ')), [text])
  const totalWords = paragraphs.reduce((n, w) => n + w.length, 0)

  const stop = () => {
    setPlaying(false)
    clearInterval(timer.current)
    synth?.cancel()
    audioRef.current?.pause()
  }

  const play = (lv: Level = level) => {
    if (!p?.audio) return
    const el = audioRef.current
    if (p.audio.files?.[lv] && el) {
      el.play().then(() => setPlaying(true)).catch(() => toast('Не удалось воспроизвести аудио'))
      return
    }
    // запасной вариант — синтезатор речи
    setPlaying(true)
    if (synth) {
      synth.cancel()
      const u = new SpeechSynthesisUtterance(p.audio.levels[lv].replace(/\n\n/g, ' '))
      u.lang = 'ru-RU'
      const ru = synth.getVoices().find((v) => v.lang.startsWith('ru'))
      if (ru) u.voice = ru
      u.onend = () => { setPlaying(false); clearInterval(timer.current); setProgress(1) }
      synth.speak(u)
    }
    clearInterval(timer.current)
    timer.current = window.setInterval(() => setProgress((x) => Math.min(1, x + 1 / 600)), 100)
  }

  useEffect(() => stop, []) // eslint-disable-line react-hooks/exhaustive-deps

  if (!p?.audio) return <Navigate to="/home" replace />

  const total = file ? duration : parseInt(p.audio.duration, 10) * 60
  const done = Math.round(progress * bars.length)
  let left = Math.round(progress * totalWords) // сколько слов «прочитано» — для подсветки текста

  const changeLevel = (lv: Level) => {
    const wasPlaying = playing
    stop()
    setLevel(lv); setProgress(0); setDuration(0)
    toast(levelToast[lv])
    // для файла новый src подхватится после рендера — запускаем в onCanPlay
    if (wasPlaying) {
      if (p.audio?.files?.[lv]) autoPlay.current = true
      else setTimeout(() => play(lv), 0)
    }
  }

  const seek = (frac: number) => {
    const el = audioRef.current
    if (file && el && el.duration) { el.currentTime = frac * el.duration; setProgress(frac) }
  }

  return (
    <div className="screen">
      {file && (
        <audio
          ref={audioRef}
          src={file}
          preload="metadata"
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onCanPlay={(e) => { if (autoPlay.current) { autoPlay.current = false; e.currentTarget.play().then(() => setPlaying(true)).catch(() => {}) } }}
          onTimeUpdate={(e) => e.currentTarget.duration && setProgress(e.currentTarget.currentTime / e.currentTarget.duration)}
          onPause={() => setPlaying(false)}
          onPlay={() => setPlaying(true)}
          onEnded={() => { setPlaying(false); setProgress(1); toast('Точка 1 прослушана. Переходите к следующей работе') }}
        />
      )}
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

        <div
          className={`wave ${file ? 'seekable' : ''}`}
          onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); seek((e.clientX - r.left) / r.width) }}
          role={file ? 'slider' : undefined} aria-label="Позиция" aria-valuenow={Math.round(progress * 100)}
        >
          {bars.map((h, i) => <i key={i} className={i < done ? 'done' : ''} style={{ height: `${h}%` }} />)}
        </div>
        <div className="row between muted" style={{ fontSize: 12, marginTop: 4 }}>
          <span>{fmt(progress * total)}</span><span>{total ? fmt(total) : '–:––'}</span>
        </div>

        <div className="controls">
          <button onClick={() => { if (file) seek(Math.max(0, progress - 15 / (total || 1))); else { setProgress(0); if (playing) play() } }} aria-label={file ? 'Назад на 15 секунд' : 'С начала'}>
            <Icon name="rewind" size={26} />
          </button>
          <button className="main" onClick={() => (playing ? stop() : play())} aria-label={playing ? 'Пауза' : 'Играть'}>
            <Icon name={playing ? 'pause' : 'play'} size={30} />
          </button>
          <button onClick={() => { stop(); toast('Следующая точка — в полной версии') }} aria-label="Дальше"><Icon name="forward" size={26} /></button>
        </div>

        <div className="transcript">
          <b className="transcript-title">Текст</b>
          {paragraphs.map((words, i) => {
            const hl = Math.max(0, Math.min(words.length, left))
            left -= words.length
            return (
              <p key={i} style={{ margin: '8px 0 0' }}>
                {progress > 0 ? <><span className="hl">{words.slice(0, hl).join(' ')}</span> {words.slice(hl).join(' ')}</> : words.join(' ')}
              </p>
            )
          })}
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
