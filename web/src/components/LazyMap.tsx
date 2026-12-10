// Mapbox GL весит ~1.6 МБ — грузим его отдельным чанком только там, где есть карта
import { lazy, Suspense, type ComponentProps } from 'react'

const Inner = lazy(() => import('./MapboxMap'))
type Props = ComponentProps<typeof Inner>

export default function LazyMap(props: Props) {
  return (
    <Suspense fallback={<div id={props.id} className={`${props.className ?? ''} map-loading`} />}>
      <Inner {...props} />
    </Suspense>
  )
}
