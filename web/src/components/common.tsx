import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useEffect, useState, type MouseEvent } from 'react'
import { Icon } from './Icon'
import { useStore } from '../lib/store'
import { asset } from '../lib/asset'
import type { Place } from '../data/content'

export function TabBar() {
  const tabs = [['/home', 'Главная', 'home'], ['/map', 'Карта', 'map'], ['/favorites', 'Избранное', 'heart'], ['/profile', 'Профиль', 'user']] as const
  return (
    <nav className="tabbar">
      {tabs.map(([to, label, ic]) => (
        <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'on' : '')}>
          <Icon name={ic} size={24} /><span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export function useBack() {
  const nav = useNavigate()
  return () => (window.history.state?.idx > 0 ? nav(-1) : nav('/home'))
}

export function BackButton({ className = 'icon-btn' }: { className?: string }) {
  const back = useBack()
  return <button className={className} onClick={back} aria-label="Назад"><Icon name="chevronLeft" /></button>
}

export function FavButton({ id, className = 'icon-btn', icon = 'heart', size = 22, style }: { id: string; className?: string; icon?: 'heart' | 'bookmark'; size?: number; style?: React.CSSProperties }) {
  const { isFav, toggleFav } = useStore()
  const on = isFav(id)
  const click = (e: MouseEvent) => { e.preventDefault(); e.stopPropagation(); toggleFav(id) }
  return (
    <button className={`${className} ${on ? 'active on' : ''}`} onClick={click} style={style} aria-label="В избранное" aria-pressed={on}>
      <Icon name={icon} size={size} />
    </button>
  )
}

export function PlaceCard({ p }: { p: Place }) {
  return (
    <Link className="place-card" to={`/place/${p.id}`}>
      <div className="ph">
        <img src={p.thumb} alt={p.name} loading="lazy" />
        <FavButton id={p.id} className="fav" size={18} />
        <span className="dist"><Icon name="pin" size={13} />{p.distance}</span>
      </div>
      <div className="body">
        <h5>{p.name}</h5>
        <p>{p.subtitle}</p>
        <div className="tags">{p.tags.map((t) => <span key={t} className="tag">{t}</span>)}</div>
      </div>
    </Link>
  )
}

export function ListItem({ p }: { p: Place }) {
  return (
    <Link className="list-item" to={`/place/${p.id}`}>
      <img src={p.thumb} alt="" loading="lazy" />
      <div className="grow">
        <h5>{p.name}</h5>
        <p>{p.subtitle}</p>
        <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
          <span className="tag">{p.distance}</span>
          <span className="tag">★ {p.rating}</span>
          {p.small && <span className="tag tag-pink">Малая выставка</span>}
        </div>
      </div>
      <Icon name="chevronRight" size={20} className="muted" />
    </Link>
  )
}

// ---------- Десктоп: шапка и подвал сайта ----------
export function SiteHeader() {
  const nav = useNavigate()
  const links = [['/home', 'Главная'], ['/search?cat=Выставки', 'Выставки'], ['/map', 'Карта'], ['/favorites', 'Избранное']] as const
  return (
    <header className="site-header desk-only">
      <div className="site-header-in">
        <Link to="/home" className="logo site-logo">Cult<b>Code</b></Link>
        <nav className="site-nav">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end className={({ isActive }) => (isActive ? 'on' : '')}>{label}</NavLink>
          ))}
        </nav>
        <form className="site-search" onSubmit={(e) => {
          e.preventDefault()
          const q = new FormData(e.currentTarget).get('q') as string
          nav(`/search?q=${encodeURIComponent(q || '')}`)
        }}>
          <Icon name="search" size={18} className="muted" />
          <input name="q" placeholder="Выставки, места, маршруты…" />
        </form>
        <Link to="/assistant" className="btn site-ai"><Icon name="sparkle" size={18} /> ИИ-помощник</Link>
        <NavLink to="/profile" className={({ isActive }) => `icon-btn green ${isActive ? 'on-ring' : ''}`} aria-label="Профиль"><Icon name="user" /></NavLink>
      </div>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer className="site-footer desk-only">
      <div className="site-footer-in">
        <div>
          <div className="logo" style={{ fontSize: 28 }}>Cult<b>Code</b></div>
          <p className="muted">Персональный культурный проводник по Петербургу: малые и камерные выставки, карта, аудиогиды и ИИ-подбор маршрута.</p>
        </div>
        <div>
          <b>Разделы</b>
          <Link to="/search?cat=Выставки">Выставки</Link>
          <Link to="/search?cat=Галереи">Галереи</Link>
          <Link to="/map">Карта</Link>
          <Link to="/assistant">ИИ-помощник</Link>
        </div>
        <div>
          <b>Площадкам</b>
          <span className="muted">Бесплатное размещение и аналитика для малых музеев и выставок на этапе пилота.</span>
        </div>
        <div>
          <b>О проекте</b>
          <span className="muted">MVP-прототип · Санкт-Петербург, 2026</span>
          <a href={asset('img/photos/CREDITS.md')} target="_blank" rel="noreferrer">Фото: Wikimedia Commons (CC)</a>
        </div>
      </div>
    </footer>
  )
}

// Десктопный режим (совпадает с брейкпоинтом в CSS)
export const DESKTOP_QUERY = '(min-width: 960px)'
export function useIsDesktop() {
  const [is, setIs] = useState(() => window.matchMedia(DESKTOP_QUERY).matches)
  useEffect(() => {
    const m = window.matchMedia(DESKTOP_QUERY)
    const on = () => setIs(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return is
}
