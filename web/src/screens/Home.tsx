import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BotAvatar, Icon, type IconName } from '../components/Icon'
import { PlaceCard, SiteFooter, TabBar } from '../components/common'
import { canInstall, promptInstall } from '../lib/store'
import { asset } from '../lib/asset'
import { categories, places } from '../data/content'

const catTarget: Record<string, string> = { exhibitions: 'Выставки', galleries: 'Галереи', walks: 'Прогулки', lectures: 'Лекции' }
const nearbyIds = ['fontanka', 'hollandia', 'erarta-loft', 'loft-lecture', 'coffee-books']

export default function Home() {
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [installable, setInstallable] = useState(canInstall())
  const nearby = places.filter((p) => nearbyIds.includes(p.id))

  return (
    <>
      <div className="screen with-nav">
        <div className="page">
          <div className="home-head row between mob-only">
            <div><div className="logo">Cult<b>Code</b></div><div className="tagline">Культура всегда рядом</div></div>
            <div className="row">
              <Link className="icon-btn flat" to="/favorites" aria-label="Избранное"><Icon name="heart" size={24} /></Link>
              <Link className="icon-btn green" to="/profile" aria-label="Профиль"><Icon name="user" /></Link>
            </div>
          </div>

          <section className="home-intro">
            <div className="home-intro-text">
              <h1 className="desk-only home-title">Ваш личный культурный гид <span className="pink">по Петербургу</span></h1>
              <p className="desk-only home-lead">Малые и камерные выставки, галереи, лекции и прогулки — на одной карте. Аудиогиды подстраиваются под вас, а ИИ-помощник соберёт маршрут на свободное время.</p>
              <form className="searchbar" onSubmit={(e) => { e.preventDefault(); nav(`/search?q=${encodeURIComponent(q)}`) }}>
                <Icon name="search" size={20} className="muted" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Найти выставки, места, маршруты…" enterKeyHint="search" />
                <button type="button" className="icon-btn flat" style={{ width: 36, height: 36 }} onClick={() => nav('/search')} aria-label="Фильтры">
                  <Icon name="filter" size={20} />
                </button>
              </form>
              <div className="cats">
                {categories.map((c, i) => (
                  <Link key={c.id} className={`cat ${i === 0 ? 'on' : ''}`} to={`/search?cat=${encodeURIComponent(catTarget[c.id])}`}>
                    <div className="tile"><Icon name={c.icon as IconName} size={28} /></div><span>{c.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            <Link className="hero" to={`/search?cat=${encodeURIComponent('Выставки')}`}>
              <img src={asset('img/photos/gallery-interior.jpg')} alt="" />
              <div className="content">
                <span className="badge">Выставки недели</span>
                <h3>Камерные выставки<br />Петербурга</h3>
                <p>Новые имена. Уютные пространства. Настоящие истории.</p>
                <span className="go"><Icon name="arrowRight" size={20} /></span>
              </div>
            </Link>
          </section>

          <button className="ai-banner" onClick={() => nav('/assistant')}>
            <BotAvatar size={46} />
            <div className="grow"><b>ИИ-помощник подберёт маршрут специально для вас</b><small>Учитывает ваши интересы, время и любимые районы</small></div>
            <span className="btn desk-only" style={{ height: 44 }}>Подобрать маршрут</span>
            <Icon name="chevronRight" size={20} className="mob-only" />
          </button>

          {installable && (
            <button className="install" onClick={async () => { await promptInstall(); setInstallable(false) }}>
              <Icon name="share" size={20} className="pink" />
              <span className="grow" style={{ textAlign: 'left' }}>Установите CultCode на главный экран</span>
              <b className="pink">Установить</b>
            </button>
          )}

          <div className="section-title"><h4>Интересные места рядом</h4><Link to="/search">Все</Link></div>
          <div className="hscroll cards-grid">{nearby.map((p) => <PlaceCard key={p.id} p={p} />)}</div>

          <div className="section-title"><h4>Аудиогиды</h4><Link to="/search?cat=Выставки">Все</Link></div>
          <div className="list-grid">
            {places.filter((p) => p.audio).slice(0, 3).map((p) => (
              <Link key={p.id} className="list-item" to={`/audio/${p.id}`}>
                <img src={p.exhibition?.img || p.thumb} alt="" />
                <div className="grow">
                  <h5>{p.audio!.title}</h5><p>{p.name}</p>
                  <span className="tag">{p.audio!.duration} · {p.audio!.stops} точек</span>
                </div>
                <span className="icon-btn play-mini"><Icon name="play" size={16} /></span>
              </Link>
            ))}
          </div>

          <section className="features desk-only">
            {([
              ['frame', 'Малые выставки', 'Камерные пространства, которые не попадают в большие афиши.'],
              ['headphones', 'Адаптивные аудиогиды', 'Одна история — три подачи: для ребёнка, туриста и знатока.'],
              ['sparkle', 'ИИ-маршрут', 'Скажите, сколько у вас времени, — помощник соберёт прогулку.'],
            ] as const).map(([ic, t, d]) => (
              <div key={t} className="feature"><span className="icon-btn green"><Icon name={ic} /></span><b>{t}</b><p>{d}</p></div>
            ))}
          </section>
        </div>
        <SiteFooter />
      </div>
      <TabBar />
    </>
  )
}
