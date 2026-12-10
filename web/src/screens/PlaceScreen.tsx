import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import MapboxMap from '../components/LazyMap'
import { BotAvatar, Icon, iconSvg } from '../components/Icon'
import { BackButton, FavButton, SiteFooter } from '../components/common'
import { useStore } from '../lib/store'
import { placeById, reviews, routes } from '../data/content'

type Tab = 'about' | 'route' | 'reviews' | 'how'

export default function PlaceScreen() {
  const { id } = useParams()
  const nav = useNavigate()
  const { toast } = useStore()
  const [tab, setTab] = useState<Tab>('about')
  const [expanded, setExpanded] = useState(false)
  const [slide, setSlide] = useState(0)
  const p = placeById(id)
  if (!p) return <Navigate to="/home" replace />

  const imgs = [p.img, p.exhibition?.img, p.thumb].filter((v, i, a): v is string => !!v && a.indexOf(v) === i)
  const routeEntry = Object.entries(routes).find(([, r]) => r.stops.includes(p.id))

  const share = async () => {
    const data = { title: p.name, text: `${p.name} — ${p.subtitle}. Нашёл в CultCode`, url: location.href }
    if (navigator.share) { try { await navigator.share(data) } catch { /* отменено */ } }
    else { await navigator.clipboard?.writeText(location.href); toast('Ссылка скопирована') }
  }

  const tabs: [Tab, string][] = [['about', p.exhibition ? 'О выставке' : 'О месте'], ['route', 'Маршрут'], ['reviews', 'Отзывы'], ['how', 'Как добраться']]

  return (
    <>
      <div className="screen">
        <div className="page place-layout">
        <div className="detail-hero">
          <div className="slides" onScroll={(e) => setSlide(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
            {imgs.map((src) => <img key={src} src={src} alt="" />)}
          </div>
          <div className="bar">
            <BackButton />
            <div className="grow" />
            <FavButton id={p.id} />
            <button className="icon-btn" onClick={share} aria-label="Поделиться"><Icon name="share" /></button>
          </div>
          <span className="counter">{slide + 1}/{imgs.length}</span>
        </div>

        <div className="detail-body">
          <h1>{p.name}</h1>
          <div className="sub">{p.subtitle}</div>
          <div className="addr"><Icon name="pin" size={15} /> Санкт-Петербург · {p.address}</div>
          <div className="row between">
            <div className="rating"><Icon name="star" size={20} /> {p.rating} <span>({p.reviews} отзывов)</span></div>
            {p.popular ? <span className="badge" style={{ marginTop: 10 }}><Icon name="sparkle" size={13} /> Популярное место</span>
              : p.small ? <span className="badge green" style={{ marginTop: 10 }}>Малая выставка</span> : null}
          </div>

          <div className="tabs">
            {tabs.map(([k, l]) => <button key={k} className={k === tab ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
          </div>

          {tab === 'about' && (
            <>
              {p.exhibition && (
                <button className="expo" onClick={() => nav(`/audio/${p.id}`)}>
                  <img src={p.exhibition.img} alt="" />
                  <div className="grow">
                    <span className="badge" style={{ fontSize: 10.5, padding: '2px 8px' }}>Текущая выставка</span>
                    <h4>{p.exhibition.title}</h4>
                    <div className="dates">{p.exhibition.dates}</div>
                    <p>{p.exhibition.text}</p>
                  </div>
                  <Icon name="chevronRight" size={20} />
                </button>
              )}
              <p className={`desc ${expanded ? '' : 'clamp'}`}>{p.description}</p>
              {!expanded && <button className="more" onClick={() => setExpanded(true)}>Читать дальше <Icon name="chevronDown" size={14} /></button>}
              {p.audio && (
                <button className="audio-card" onClick={() => nav(`/audio/${p.id}`)}>
                  <span className="pl"><Icon name="headphones" /></span>
                  <div className="grow">
                    <b style={{ fontSize: 14 }}>{p.audio.title}</b>
                    <div className="muted" style={{ fontSize: 12 }}>{p.audio.duration} · {p.audio.stops} точек · подстраивается под вас</div>
                  </div>
                  <Icon name="play" size={18} className="pink" />
                </button>
              )}
              <div className="info-grid">
                <div className="info"><Icon name="clock" size={20} /><div><b>Часы работы</b><small>{p.hours}</small></div></div>
                <div className="info"><Icon name="walk" size={20} /><div><b>Как добраться</b><small>{p.howTo}</small></div></div>
                {p.price && <div className="info"><Icon name="ticket" size={20} /><div><b>Билеты</b><small>{p.price}</small></div></div>}
                <div className="info"><Icon name="camera" size={20} /><div><b>Узнать по фото</b><small>Скоро</small></div></div>
              </div>
            </>
          )}

          {tab === 'route' && (routeEntry ? (
            <div className="route-msg" style={{ marginTop: 14 }}>
              <h4>{routeEntry[1].title}</h4>
              <div className="muted" style={{ fontSize: 13 }}>{routeEntry[1].time} · {routeEntry[1].walk} пешком</div>
              <ol className="stops">
                {routeEntry[1].stops.map((s, i) => (
                  <li key={s}><span className="n">{i + 1}</span><span className="grow" style={{ fontWeight: s === p.id ? 600 : 400 }}>{placeById(s)!.name}</span></li>
                ))}
              </ol>
              <Link className="btn block soft" to={`/map?route=${routeEntry[0]}`}>Открыть на карте</Link>
            </div>
          ) : (
            <p className="desc">Это место пока не входит в готовые маршруты. <Link className="pink" to={`/assistant?place=${p.id}`}>Попросите ИИ-помощника собрать маршрут</Link>.</p>
          ))}

          {tab === 'reviews' && (
            <>
              {reviews.map((r) => (
                <div key={r.name} className="review">
                  <div className="row between"><b style={{ fontSize: 14 }}>{r.name}</b><span className="stars">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span></div>
                  <p>{r.text}</p>
                </div>
              ))}
              <button className="btn block ghost" style={{ marginTop: 14 }} onClick={() => toast('Отзывы появятся после пилота')}>Написать отзыв</button>
            </>
          )}

          {tab === 'how' && (
            <>
              <div className="info" style={{ marginTop: 14 }}><Icon name="pin" size={20} /><div><b>{p.address}</b><small>{p.howTo}</small></div></div>
              <div style={{ height: 200, borderRadius: 16, marginTop: 12, overflow: 'hidden' }}>
                <MapboxMap center={p.coords} zoom={15} interactive={false} className="mini-map"
                  markers={[{ id: p.id, coords: p.coords, center: true, html: `<div class="map-pin pink"><div class="dot">${iconSvg('frame', 18)}</div></div>` }]} />
              </div>
              <div className="row" style={{ marginTop: 12 }}>
                <a className="btn soft grow" href={`https://yandex.ru/maps/?rtext=~${p.coords.join(',')}&rtt=pd`} target="_blank" rel="noreferrer">Яндекс Карты</a>
                <a className="btn soft grow" href={`https://2gis.ru/spb/geo/${p.coords[1]},${p.coords[0]}`} target="_blank" rel="noreferrer">2ГИС</a>
              </div>
            </>
          )}

          <div className="sticky-actions">
        <div className="row">
          <button className="btn grow" onClick={() => nav(`/map?route=${routeEntry ? routeEntry[0] : 'art'}`)}>Построить маршрут <Icon name="arrowRight" /></button>
          <FavButton id={p.id} icon="bookmark" className="icon-btn bookmark-btn" />
        </div>
        <button className="ask-ai" onClick={() => nav(`/assistant?place=${p.id}`)}>
          <BotAvatar size={36} /><span className="grow">Задайте вопрос ИИ-помощнику</span><Icon name="chevronRight" size={20} />
        </button>
          </div>
        </div>
        </div>
        <SiteFooter />
      </div>
    </>
  )
}
