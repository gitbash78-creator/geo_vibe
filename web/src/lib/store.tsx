// Состояние пользователя без бэкенда: React Context + localStorage.
// В продакшене заменить на API (профиль, избранное, маршруты).
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { Level } from '../data/content'

export interface UserState {
  onboarded: boolean
  interests: string[]
  level: Level
  favs: string[]
  savedRoutes: string[]
  visited: number
  name: string
}

const KEY = 'cc-state'
const defaults: UserState = {
  onboarded: false,
  interests: ['Современное искусство', 'Прогулки'],
  level: 'tourist',
  favs: ['fontanka'],
  savedRoutes: [],
  visited: 3,
  name: 'Гость',
}

interface Ctx {
  state: UserState
  update: (patch: Partial<UserState>) => void
  toggleFav: (id: string) => void
  isFav: (id: string) => boolean
  toast: (text: string) => void
  reset: () => void
}

const StoreCtx = createContext<Ctx | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UserState>(() => ({ ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }))
  const [toastText, setToastText] = useState('')
  const [toastOn, setToastOn] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)) }, [state])

  const toast = useCallback((text: string) => {
    setToastText(text); setToastOn(true)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setToastOn(false), 2000)
  }, [])

  const update = useCallback((patch: Partial<UserState>) => setState((s) => ({ ...s, ...patch })), [])

  const isFav = useCallback((id: string) => state.favs.includes(id), [state.favs])

  const toggleFav = useCallback((id: string) => {
    const on = !state.favs.includes(id)
    setState((s) => ({ ...s, favs: on ? [...s.favs, id] : s.favs.filter((x) => x !== id) }))
    toast(on ? 'Добавлено в избранное' : 'Удалено из избранного')
  }, [state.favs, toast])

  const reset = useCallback(() => { localStorage.removeItem(KEY); setState(defaults) }, [])

  return (
    <StoreCtx.Provider value={{ state, update, toggleFav, isFav, toast, reset }}>
      {children}
      <div className={`toast ${toastOn ? 'show' : ''}`} role="status" aria-live="polite">{toastText}</div>
    </StoreCtx.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreCtx)
  if (!ctx) throw new Error('useStore outside StoreProvider')
  return ctx
}

// Захват события установки PWA
let deferredInstall: (Event & { prompt: () => Promise<void>; userChoice: Promise<unknown> }) | null = null
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstall = e as typeof deferredInstall })
export const canInstall = () => !!deferredInstall
export async function promptInstall() {
  if (!deferredInstall) return false
  await deferredInstall.prompt(); await deferredInstall.userChoice; deferredInstall = null
  return true
}
