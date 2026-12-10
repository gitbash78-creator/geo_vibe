// Обёртка над Mapbox GL JS v3. Координаты в данных — [lat, lng], Mapbox ждёт [lng, lat].
import { useEffect, useRef, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'

mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN ?? ''

export type LatLng = [number, number]
export const STYLES = {
  color: 'mapbox://styles/mapbox/streets-v12',
  pale: 'mapbox://styles/mapbox/light-v11',
} as const
export type StyleKey = keyof typeof STYLES

export interface MapMarker {
  id: string
  coords: LatLng
  html: string
  onClick?: (near: boolean) => void // near — карта приближена, карточки видны
  center?: boolean // якорь по центру (точка «я здесь»)
  anchorBottom?: boolean // нижний край элемента — точка на координате (точка + карточка над ней)
}

interface Props {
  center: LatLng
  zoom: number
  markers: MapMarker[]
  line?: LatLng[]
  fit?: LatLng[]
  fitPadding?: mapboxgl.PaddingOptions | number
  focus?: LatLng
  flyHome?: { coords: LatLng; n: number }
  styleKey?: StyleKey
  interactive?: boolean
  className?: string
  id?: string
}

const toLngLat = ([lat, lng]: LatLng): [number, number] => [lng, lat]
const LINE_ID = 'cc-route'
export const NEAR_ZOOM = 14.5 // с этого масштаба над точками показываются карточки

export default function MapboxMap({ center, zoom, markers, line, fit, fitPadding = 60, focus, flyHome, styleKey = 'color', interactive = true, className, id }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const map = useRef<mapboxgl.Map | null>(null)
  const mk = useRef<mapboxgl.Marker[]>([])
  const lineRef = useRef<LatLng[] | undefined>(line)
  lineRef.current = line
  const ready = useRef(false) // стиль загружен — можно добавлять слои
  // Если карта не поднялась (нет токена, нет WebGL, токен отклонён) — показываем заглушку, а не роняем приложение
  const [failed, setFailed] = useState<null | 'token' | 'init'>(mapboxgl.accessToken ? null : 'token')

  // Линия маршрута: GeoJSON-слой; пересоздаётся после смены стиля
  const drawLine = () => {
    const m = map.current
    if (!m || !ready.current) return
    if (m.getLayer(LINE_ID)) m.removeLayer(LINE_ID)
    if (m.getSource(LINE_ID)) m.removeSource(LINE_ID)
    const pts = lineRef.current
    if (!pts?.length) return
    m.addSource(LINE_ID, { type: 'geojson', data: { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pts.map(toLngLat) } } })
    m.addLayer({
      id: LINE_ID, type: 'line', source: LINE_ID,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#E0569B', 'line-width': 5, 'line-dasharray': [0.1, 2] },
    })
  }

  useEffect(() => {
    if (!box.current || !mapboxgl.accessToken) return
    let m: mapboxgl.Map
    try {
      m = new mapboxgl.Map({
      container: box.current,
      style: STYLES[styleKey],
      center: toLngLat(center),
      zoom,
      language: 'ru',
      interactive,
      attributionControl: true,
      cooperativeGestures: false,
      pitchWithRotate: false,
      dragRotate: false,
      })
    } catch (e) {
      console.error('Mapbox init failed', e)
      setFailed('init')
      return
    }
    m.on('error', (e) => {
      const status = (e.error as { status?: number } | undefined)?.status
      if (status === 401 || status === 403) setFailed('token')
    })
    m.touchZoomRotate.disableRotation()
    map.current = m
    const lowZoom = () => {
      box.current?.classList.toggle('z-low', m.getZoom() < 13)
      box.current?.classList.toggle('z-near', m.getZoom() >= NEAR_ZOOM)
    }
    m.on('zoom', lowZoom)
    m.on('zoomend', lowZoom)
    m.on('load', lowZoom)
    m.on('style.load', () => {
      ready.current = true
      // убираем POI-иконки Mapbox, чтобы выделялись наши места
      for (const id of ['poi-label', 'transit-label']) if (m.getLayer(id)) m.setLayoutProperty(id, 'visibility', 'none')
      drawLine()
    })
    const ro = new ResizeObserver(() => m.resize())
    ro.observe(box.current)
    return () => { ro.disconnect(); mk.current.forEach((x) => x.remove()); m.remove(); map.current = null }
    // карта создаётся один раз; остальное обновляется эффектами ниже
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Маркеры — HTML-элементы
  useEffect(() => {
    const m = map.current
    if (!m) return
    mk.current.forEach((x) => x.remove())
    mk.current = markers.map((p) => {
      const el = document.createElement('div')
      el.className = 'cc-marker'
      el.innerHTML = p.html
      if (p.onClick) el.addEventListener('click', (e) => { e.stopPropagation(); p.onClick!(m.getZoom() >= NEAR_ZOOM) })
      const opts: mapboxgl.MarkerOptions = p.center ? { element: el }
        : p.anchorBottom ? { element: el, anchor: 'bottom', offset: [0, 9] } // 9 = радиус точки с обводкой
        : { element: el, anchor: 'top', offset: [0, -19] }
      return new mapboxgl.Marker(opts).setLngLat(toLngLat(p.coords)).addTo(m)
    })
  }, [markers])

  useEffect(() => { drawLine() }, [line]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const m = map.current
    if (!m || !fit?.length) return
    const b = new mapboxgl.LngLatBounds()
    fit.forEach((c) => b.extend(toLngLat(c)))
    m.fitBounds(b, { padding: fitPadding, maxZoom: 15, duration: 600 })
  }, [fit, fitPadding])

  useEffect(() => { if (focus && map.current) map.current.flyTo({ center: toLngLat(focus), zoom: Math.max(map.current.getZoom(), 15) }) }, [focus])
  useEffect(() => { if (flyHome?.n && map.current) map.current.flyTo({ center: toLngLat(flyHome.coords), zoom: 15 }) }, [flyHome])
  const styleRef = useRef(styleKey)
  useEffect(() => {
    if (styleRef.current === styleKey) return
    styleRef.current = styleKey
    ready.current = false
    map.current?.setStyle(STYLES[styleKey])
  }, [styleKey])

  return (
    <div ref={box} id={id} className={className}>
      {failed && (
        <div className="map-fallback">
          <b>Карта временно недоступна</b>
          <span>{failed === 'token'
            ? 'Не задан или отклонён токен Mapbox. Список мест и маршруты работают.'
            : 'Браузер не поддерживает WebGL. Список мест и маршруты работают.'}</span>
        </div>
      )}
    </div>
  )
}
