// Установка PWA на экран «Домой».
// Chrome/Edge/Android дают событие beforeinstallprompt → можно показать системное окно установки.
// iOS/iPadOS (любой браузер) такого API нет — только инструкция «Поделиться → На экран „Домой“».

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

const INSTALLED_KEY = 'cc-installed'
const DISMISS_KEY = 'cc-install-dismissed'
const DISMISS_DAYS = 3

let deferred: InstallEvent | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((fn) => fn())

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault() // не даём браузеру показать свою плашку — покажем свою
  deferred = e as InstallEvent
  emit()
})
window.addEventListener('appinstalled', () => {
  deferred = null
  localStorage.setItem(INSTALLED_KEY, '1')
  emit()
})


/** Подписка на появление/исчезновение возможности нативной установки */
export function onInstallChange(fn: () => void) {
  listeners.add(fn)
  return () => { listeners.delete(fn) }
}

export const canInstall = () => !!deferred

/** Показать системное окно установки. true — пользователь согласился */
export async function promptInstall() {
  if (!deferred) return false
  const e = deferred
  deferred = null
  await e.prompt()
  const { outcome } = await e.userChoice
  emit()
  return outcome === 'accepted'
}

/** Уже открыто как установленное приложение */
export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true

export type Platform = 'ios-safari' | 'ios-other' | 'in-app' | 'android' | 'desktop'

export function detectPlatform(): Platform {
  const ua = navigator.userAgent
  const iOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  if (/Instagram|FBAN|FBAV|Telegram|VKClient|Line\//i.test(ua)) return 'in-app'
  if (iOS) return /CriOS|FxiOS|EdgiOS|YaBrowser/.test(ua) ? 'ios-other' : 'ios-safari'
  if (/Android/i.test(ua)) return 'android'
  return 'desktop'
}

export const wasDismissedRecently = () => {
  const t = Number(localStorage.getItem(DISMISS_KEY) || 0)
  return Date.now() - t < DISMISS_DAYS * 24 * 3600 * 1000
}
export const rememberDismiss = () => localStorage.setItem(DISMISS_KEY, String(Date.now()))

// Ручное открытие окна (кнопка «Установить приложение» в профиле)
export const OPEN_EVENT = 'cc-open-install'
export const openInstallPrompt = () => window.dispatchEvent(new Event(OPEN_EVENT))
