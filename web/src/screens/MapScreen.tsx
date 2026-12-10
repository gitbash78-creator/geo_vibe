import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import MapboxMap from '../components/LazyMap'
import type { LatLng, MapMarker, StyleKey } from '../components/MapboxMap'
import { BotAvatar, Icon } from '../components/Icon'
import { BackButton, TabBar, useIsDesktop } from '../components/common'
import { useStore } from '../lib/store'
import { mapFilters, placeById, places, routes, typeColors, type Place, type PlaceType } from '../data/content'

const ME: LatLng = [59.9343, 30.3351] // демо-геопозиция: Невский пр.

// Маршрут: нумерованные пины. Обычный режим: цветная точка категории, над ней — карточка (видна при приближении)
const routePin = (p: Place, n: number) =>
  `<div class="map-pin num"><div class="dot">${n}</div><div class="lbl">${p.name}</div></div>`

const pointHtml = (p: Place, on: boolean) => `
  <div class="cc-pt ${on ? 'is-on' : ''}" style="--c:${typeColors[p.type]}">
    <div class="pt-card">
      <img src="${p.thumb}" alt="" loading="lazy" />
      <div class="pt-body">
        <span class="pt-type">${p.type}</span>
        <b>${p.name}</b>
        <small>${p.subtitle}</small>
        <span class="pt-meta">★ ${p.rating} · ${p.distance}</span>
      </div>
    </div>
    <i class="pt-dot"></i>
  </div>`

export default function MapScreen() {
  const nav = useNavigate()
  const { toast } = useStore()
  const [params] = useSearchParams()
  const routeKey = params.get('route') || ''
  const route = routes[routeKey]
  const [filter, setFilter] = useState('Все')
  const [tiles, setTiles] = useState<StyleKey>('color')
  const [selected, setSelected] = useState<Place | null>(null)
  const [fly, setFly] = useState(0)
  const desktop = useIsDesktop()

  const list = useMemo(
    () => (route ? route.stops.map((s) => placeById(s)!) : places.filter((p) => filter === 'Все' || p.type === filter)),
    [route, filter],
  )
  const fit = useMemo(() => list.map((p) => p.coords), [list])
  const markers = useMemo<MapMarker[]>(() => [
    { id: 'me', coords: ME, html: '<div class="me-dot"></div>', center: true },
    ...list.map((p, i): MapMarker => route
      ? { id: p.id, coords: p.coords, html: routePin(p, i + 1), onClick: () => nav(`/place/${p.id}`) }
      : {
        id: p.id, coords: p.coords, html: pointHtml(p, selected?.id === p.id), anchorBottom: true,
        // издалека — приближаем к точке, вблизи (видна карточка) — открываем страницу места
        onClick: (near) => (near ? nav(`/place/${p.id}`) : setSelected({ ...p })),
      }),
  ], [list, route, nav, selected])
  // новый объект при каждом выборе — карта снова подлетает к точке
  const focus = useMemo<LatLng | undefined>(() => (selected ? [...selected.coords] : undefined), [selected])
  const padding = useMemo(
    () => (desktop ? 70 : { top: route ? 90 : 180, bottom: route ? 340 : 240, left: 40, right: 70 }),
    [desktop, route],
  )

  return (
    <>
      <div className="map-screen">
        <MapboxMap id="map" center={[59.9335, 30.327]} zoom={12.6} markers={markers} line={route ? fit : undefined}
          fit={fit} fitPadding={padding} focus={focus} flyHome={{ coords: ME, n: fly }} styleKey={tiles} />

        <aside className="map-panel">
        <div className="map-top">
          <div className="row between">
            <BackButton />
            {route && <div className="chip" style={{ height: 42, fontWeight: 600 }}><Icon name="walk" size={18} className="pink" /> {route.title}</div>}
            <Link className="icon-btn" to="/search" aria-label="Поиск"><Icon name="search" /></Link>
          </div>
          {!route && (
            <div className="map-chips">
              {mapFilters.map((f) => (
                <button key={f} className={`chip ${f === filter ? 'active' : ''}`} onClick={() => { setFilter(f); setSelected(null) }}>
                  {f !== 'Все' && <i className="legend-dot" style={{ background: typeColors[f as PlaceType] }} />}{f}
                </button>
              ))}
            </div>
          )}
        </div>

        {!route && (
          <div className="map-list desk-only">
            <div className="muted" style={{ fontSize: 13, margin: '4px 2px 10px' }}>{list.length} мест на карте</div>
            {list.map((p) => (
              <button key={p.id} className={`map-list-item ${selected?.id === p.id ? 'on' : ''}`} onClick={() => setSelected({ ...p })}>
                <img src={p.thumb} alt="" />
                <div className="grow"><span className="pt-type" style={{ color: typeColors[p.type] }}><i className="legend-dot" style={{ background: typeColors[p.type] }} />{p.type}</span><b>{p.name}</b><small>{p.subtitle}</small><span className="tag">★ {p.rating} · {p.distance}</span></div>
              </button>
            ))}
          </div>
        )}

        <div className={`map-bottom ${route ? 'is-route' : ''}`}>
          {route ? (
            <div className="ai-card" style={{ display: 'block' }}>
              <div className="row between"><b>{route.title}</b><span className="badge green">{route.time} · {route.walk}</span></div>
              <ol className="stops">
                {route.stops.map((s, i) => {
                  const p = placeById(s)!
                  return <li key={s}><span className="n">{i + 1}</span><Link className="grow" to={`/place/${s}`}>{p.name}</Link><small className="muted">{p.type}</small></li>
                })}
              </ol>
              <button className="btn block" onClick={() => { toast(`Маршрут запущен. Первая точка — ${placeById(route.stops[0])!.name}`); setTimeout(() => nav(`/place/${route.stops[0]}`), 900) }}>
                Начать маршрут <Icon name="arrowRight" />
              </button>
            </div>
          ) : (
            <>
              <button className="ai-card" onClick={() => nav('/assistant')}>
                <BotAvatar size={40} />
                <div className="grow"><b>ИИ-помощник</b><span className="beta">БЕТА</span><small>Подберёт маршрут по вашим интересам</small></div>
                <Icon name="chevronRight" size={20} />
              </button>
              <button className="btn block" onClick={() => nav('/map?route=art')}>Показать маршрут на карте <Icon name="arrowRight" /></button>
            </>
          )}
        </div>
        </aside>

        <div className="map-side">
          <button className="icon-btn" onClick={() => toast('Геолокация: Невский проспект (демо)')}><Icon name="navigate" size={20} /></button>
          <button className="icon-btn" onClick={() => { setTiles((t) => (t === 'color' ? 'pale' : 'color')); toast('Схема карты изменена') }}><Icon name="layers" size={20} /></button>
          <button className="icon-btn locate-btn" data-route={route ? 1 : 0} onClick={() => setFly((n) => n + 1)}><Icon name="locate" size={20} /></button>
        </div>

      </div>
      {!route && <TabBar />}
    </>
  )
}
