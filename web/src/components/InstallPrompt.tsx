// Окно «Установить на экран Домой»: показывается при открытии (кроме онбординга и уже установленного приложения).
// Где можно — кнопка вызывает системную установку; где нельзя (iOS и др.) — пошаговая инструкция.
import { useEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { Icon } from './Icon'
import { asset } from '../lib/asset'
import { useStore } from '../lib/store'
import {
  canInstall, detectPlatform, isStandalone, onInstallChange, OPEN_EVENT, promptInstall, rememberDismiss, wasDismissedRecently,
} from '../lib/install'

const SHOW_DELAY = 2500 // даём пользователю увидеть экран, заодно успевает прийти beforeinstallprompt

// Значок «Поделиться» как в Safari
const ShareGlyph = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#007AFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 15V3M8 7l4-4 4 4" /><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" />
  </svg>
)
const AddGlyph = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="4" /><path d="M12 8v8M8 12h8" />
  </svg>
)
const DotsGlyph = () => <b style={{ fontSize: 18, lineHeight: 1, letterSpacing: -1 }}>⋮</b>

export default function InstallPrompt() {
  const { pathname } = useLocation()
  const { toast } = useStore()
  const [open, setOpen] = useState(false)
  const [native, setNative] = useState(canInstall())
  const platform = detectPlatform()
  const onOnboarding = pathname.startsWith('/onboarding')

  useEffect(() => onInstallChange(() => setNative(canInstall())), [])

  // Автопоказ при открытии
  useEffect(() => {
    if (onOnboarding || isStandalone() || wasDismissedRecently()) return
    const t = setTimeout(() => setOpen(true), SHOW_DELAY)
    return () => clearTimeout(t)
  }, [onOnboarding])

  // Ручной вызов (кнопка в профиле)
  useEffect(() => {
    const h = () => {
      if (isStandalone()) return toast('Приложение уже установлено')
      setOpen(true)
    }
    window.addEventListener(OPEN_EVENT, h)
    return () => window.removeEventListener(OPEN_EVENT, h)
  }, [toast])

  if (!open) return null

  const close = () => { rememberDismiss(); setOpen(false) }
  const install = async () => {
    const ok = await promptInstall()
    setOpen(false)
    if (ok) toast('CultCode установлен на экран Домой')
    else rememberDismiss()
  }

  const steps: [ReactNode, ReactNode][] =
    platform === 'ios-safari' ? [
      [<ShareGlyph />, <>Нажмите <b>«Поделиться»</b> внизу экрана (на iPad — вверху)</>],
      [<AddGlyph />, <>Пролистайте и выберите <b>«На экран „Домой“»</b></>],
      [<Icon name="check" size={18} />, <>Нажмите <b>«Добавить»</b> — иконка CultCode появится на экране</>],
    ] : platform === 'ios-other' ? [
      [<ShareGlyph />, <>Нажмите <b>«Поделиться»</b> в меню браузера (в Chrome — справа в адресной строке)</>],
      [<AddGlyph />, <>Выберите <b>«На экран „Домой“»</b>. Если пункта нет — откройте сайт в <b>Safari</b></>],
      [<Icon name="check" size={18} />, <>Нажмите <b>«Добавить»</b></>],
    ] : platform === 'in-app' ? [
      [<DotsGlyph />, <>Нажмите <b>⋮</b> или <b>⋯</b> в углу экрана</>],
      [<Icon name="globe" size={18} />, <>Выберите <b>«Открыть в браузере»</b> (Safari или Chrome)</>],
      [<AddGlyph />, <>В браузере снова откройте это окно и установите приложение</>],
    ] : platform === 'android' ? [
      [<DotsGlyph />, <>Откройте меню браузера <b>⋮</b> (справа вверху)</>],
      [<AddGlyph />, <>Выберите <b>«Установить приложение»</b> или <b>«Добавить на главный экран»</b></>],
      [<Icon name="check" size={18} />, <>Подтвердите — иконка CultCode появится на экране</>],
    ] : [
      [<AddGlyph />, <>В адресной строке Chrome или Edge нажмите значок <b>установки</b> справа</>],
      [<DotsGlyph />, <>Или меню <b>⋮</b> → <b>«Установить CultCode»</b>. В Safari на Mac: <b>Файл → Добавить в Dock</b></>],
    ]

  return (
    <div className="install-overlay" onClick={close}>
      <div className="install-sheet" role="dialog" aria-modal="true" aria-labelledby="install-title" onClick={(e) => e.stopPropagation()}>
        <button className="install-close" onClick={close} aria-label="Закрыть"><Icon name="close" size={20} /></button>
        <div className="install-head">
          <img src={asset('icons/icon-192.png')} alt="" className="install-icon" />
          <div>
            <h3 id="install-title">Установите CultCode</h3>
            <p>Иконка на экране «Домой», запуск в один тап, работа без интернета</p>
          </div>
        </div>

        {native ? (
          <button className="btn block" onClick={install}>Установить <Icon name="arrowRight" /></button>
        ) : (
          <ol className="install-steps">
            {steps.map(([ic, text], i) => (
              <li key={i}><span className="install-step-ic">{ic}</span><span>{text}</span></li>
            ))}
          </ol>
        )}

        <button className="install-later" onClick={close}>{native ? 'Не сейчас' : 'Понятно'}</button>
        {platform === 'ios-safari' && !native && <div className="install-arrow" aria-hidden="true" />}
      </div>
    </div>
  )
}
