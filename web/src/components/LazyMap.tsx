// Mapbox GL весит ~1.6 МБ — грузим его отдельным чанком только там, где есть карта.
// ErrorBoundary: любая ошибка карты (чанк не загрузился, сбой WebGL) не роняет приложение целиком.
import { Component, lazy, Suspense, type ComponentProps, type ReactNode } from 'react'

const Inner = lazy(() => import('./MapboxMap'))
type Props = ComponentProps<typeof Inner>

class MapErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { error: boolean }> {
  state = { error: false }
  static getDerivedStateFromError() { return { error: true } }
  componentDidCatch(e: unknown) { console.error('Map crashed', e) }
  render() { return this.state.error ? this.props.fallback : this.props.children }
}

export default function LazyMap(props: Props) {
  const box = (content?: ReactNode) => <div id={props.id} className={`${props.className ?? ''} map-loading`}>{content}</div>
  return (
    <MapErrorBoundary fallback={box(<div className="map-fallback"><b>Карта временно недоступна</b><span>Обновите страницу или попробуйте позже.</span></div>)}>
      <Suspense fallback={box()}>
        <Inner {...props} />
      </Suspense>
    </MapErrorBoundary>
  )
}
