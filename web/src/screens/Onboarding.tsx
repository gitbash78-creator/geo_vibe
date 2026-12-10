import { useNavigate } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { useStore } from '../lib/store'
import { asset } from '../lib/asset'
import { interests, levelNames, type Level } from '../data/content'

export function Welcome() {
  const nav = useNavigate()
  return (
    <div className="onb">
      <div className="blob" style={{ width: 160, height: 160, left: -60, top: 330 }} />
      <div className="logo">Cult<b>Code</b></div>
      <h2>Ваш личный<br />культурный гид<br />по Петербургу</h2>
      <p className="onb-lead desk-only">Малые выставки, карта культурных мест, аудиогиды, которые подстраиваются под вас, и ИИ-помощник, который соберёт маршрут на свободный вечер.</p>
      <div className="art"><img src={asset('img/photos/spb-panorama.jpg')} className="desk-only" alt="" /><img src={asset('img/spb.jpg')} className="mob-only" alt="Петропавловская крепость и мост через Неву" /></div>
      <div className="bottom">
        <button className="btn block" onClick={() => nav('/onboarding/interests')}>Начать <Icon name="arrowRight" /></button>
        <div className="dots"><i className="on" /><i /><i /><i /></div>
      </div>
    </div>
  )
}

export function Interests() {
  const nav = useNavigate()
  const { state, update } = useStore()
  const toggle = (i: string) =>
    update({ interests: state.interests.includes(i) ? state.interests.filter((x) => x !== i) : [...state.interests, i] })

  return (
    <div className="onb onb-interests" style={{ paddingTop: 'calc(24px + var(--safe-top))' }}>
      <div className="pad"><button className="icon-btn" onClick={() => nav(-1)} aria-label="Назад"><Icon name="chevronLeft" /></button></div>
      <h2 style={{ fontSize: 28, marginTop: 20 }}>Что вам интересно?</h2>
      <p className="muted" style={{ margin: '8px 28px 0', fontSize: 14 }}>ИИ-помощник подберёт выставки и маршруты под ваши интересы</p>
      <div className="interests">
        {interests.map((i) => (
          <button key={i} className={`chip ${state.interests.includes(i) ? 'active' : ''}`} onClick={() => toggle(i)}>{i}</button>
        ))}
      </div>
      <div className="label">Уровень погружения аудиогида</div>
      <div className="seg">
        {(Object.keys(levelNames) as Level[]).map((k) => (
          <button key={k} className={state.level === k ? 'on' : ''} onClick={() => update({ level: k })}>{levelNames[k]}</button>
        ))}
      </div>
      <p className="muted" style={{ margin: '10px 28px 0', fontSize: 12.5 }}>
        Один и тот же проверенный контент — разная подача: для ребёнка, туриста или знатока искусства.
      </p>
      <div style={{ flex: 1 }} />
      <div className="bottom">
        <button className="btn block" onClick={() => { update({ onboarded: true }); nav('/home', { replace: true }) }}>
          Продолжить <Icon name="arrowRight" />
        </button>
        <div className="dots"><i /><i className="on" /><i /><i /></div>
      </div>
    </div>
  )
}
