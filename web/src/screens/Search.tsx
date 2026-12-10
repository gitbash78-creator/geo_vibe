import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { BackButton, ListItem, SiteFooter, TabBar } from '../components/common'
import { places } from '../data/content'

const cats = ['Все', 'Музеи', 'Выставки', 'Галереи', 'Лекции', 'Культурные места', 'Кофейни', 'Парки', 'Прогулки']

export default function Search() {
  const [params, setParams] = useSearchParams()
  const cat = params.get('cat') || 'Все'
  const text = params.get('q') || ''

  const results = useMemo(() => {
    const t = text.toLowerCase()
    return places
      .filter((p) => {
        const okCat = cat === 'Все' || p.type === cat
          || (cat === 'Прогулки' && p.tags.includes('Прогулка'))
          || (cat === 'Выставки' && !!p.exhibition && ['Выставки', 'Галереи', 'Культурные места'].includes(p.type))
        const okText = !t || [p.name, p.subtitle, p.address, ...p.tags].join(' ').toLowerCase().includes(t)
        return okCat && okText
      })
      .sort((a, b) => Number(!!b.small) - Number(!!a.small)) // малые выставки — первыми
  }, [cat, text])

  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    setParams(next, { replace: true })
  }

  return (
    <>
      <div className="screen with-nav">
        <div className="page">
        <h1 className="page-title desk-only">{cat === 'Все' ? 'Каталог' : cat}</h1>
        <div className="row pad search-row" style={{ paddingTop: 14 }}>
          <span className="mob-only"><BackButton /></span>
          <form className="searchbar grow" style={{ margin: 0 }} onSubmit={(e) => e.preventDefault()}>
            <Icon name="search" size={20} className="muted" />
            <input value={text} onChange={(e) => set({ q: e.target.value })} placeholder="Поиск" autoFocus={!cat || cat === 'Все'} />
          </form>
        </div>
        <div className="hscroll" style={{ padding: '14px 18px' }}>
          {cats.map((c) => (
            <button key={c} className={`chip ${c === cat ? 'active' : ''}`} onClick={() => set({ cat: c === 'Все' ? '' : c })}>{c}</button>
          ))}
        </div>
        {results.length ? <div className="list-grid">{results.map((p) => <ListItem key={p.id} p={p} />)}</div> : (
          <div className="empty">Ничего не нашлось.<br /><br /><Link className="btn soft" to="/assistant">Спросить ИИ-помощника</Link></div>
        )}
        </div>
        <SiteFooter />
      </div>
      <TabBar />
    </>
  )
}
