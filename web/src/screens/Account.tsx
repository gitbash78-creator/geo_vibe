import { Link, useNavigate } from 'react-router-dom'
import { BotAvatar, Icon } from '../components/Icon'
import { ListItem, SiteFooter, TabBar } from '../components/common'
import { promptInstall, useStore } from '../lib/store'
import { asset } from '../lib/asset'
import { levelNames, placeById, routes } from '../data/content'

export function Favorites() {
  const nav = useNavigate()
  const { state } = useStore()
  const list = state.favs.map((id) => placeById(id)).filter((p) => !!p)
  return (
    <>
      <div className="screen with-nav">
        <div className="page">
        <h1 className="page-title">Избранное</h1>
        <p className="muted pad" style={{ margin: '0 0 14px', fontSize: 14 }}>Сохранённые места и выставки</p>
        {list.length ? (
          <>
            <div className="list-grid">{list.map((p) => <ListItem key={p.id} p={p} />)}</div>
            <div className="pad fav-cta" style={{ marginTop: 8 }}>
              <button className="btn block soft" onClick={() => nav('/assistant')}><BotAvatar size={30} /> Собрать маршрут из избранного</button>
            </div>
          </>
        ) : (
          <div className="empty">
            <div className="icon-btn green"><Icon name="heart" size={28} /></div>
            Здесь появятся места, которые вы отметите сердечком.<br /><br />
            <Link className="btn" to="/home">Найти места</Link>
          </div>
        )}
        </div>
        <SiteFooter />
      </div>
      <TabBar />
    </>
  )
}

export function Profile() {
  const nav = useNavigate()
  const { state, toast, reset } = useStore()
  const soon = () => toast('Появится по дорожной карте (12–24 мес)')
  const install = async () => {
    if (!(await promptInstall()))
      toast(/iPhone|iPad/.test(navigator.userAgent) ? 'Safari → «Поделиться» → «На экран Домой»' : 'Меню браузера → «Установить приложение»')
  }
  return (
    <>
      <div className="screen with-nav">
        <div className="page">
        <h1 className="page-title">Профиль</h1>
        <div className="profile-grid">
        <div className="profile-main">
        <div className="card profile-card">
          <div className="avatar">{state.name[0]}</div>
          <div className="grow"><b style={{ fontSize: 18 }}>{state.name}</b><div className="muted" style={{ fontSize: 13 }}>Санкт-Петербург · {levelNames[state.level]}</div></div>
          <span className="badge">Пилот</span>
        </div>
        <div className="stats">
          <div className="stat"><b>{state.visited}</b><small>посещено</small></div>
          <div className="stat"><b>{state.favs.length}</b><small>в избранном</small></div>
          <div className="stat"><b>{state.savedRoutes.length}</b><small>маршрутов</small></div>
        </div>

        <div className="section-title"><h4>Мои интересы</h4><Link to="/onboarding/interests">Изменить</Link></div>
        <div className="pad row" style={{ flexWrap: 'wrap', gap: 8 }}>
          {state.interests.length ? state.interests.map((i) => <span key={i} className="chip">{i}</span>) : <span className="muted">Не выбраны</span>}
        </div>

        </div>
        <div className="profile-side">
        {state.savedRoutes.length > 0 && (
          <>
            <div className="section-title"><h4>Сохранённые маршруты</h4></div>
            {state.savedRoutes.map((k) => (
              <Link key={k} className="list-item" to={`/map?route=${k}`} style={{ padding: 14 }}>
                <span className="icon-btn green"><Icon name="walk" /></span>
                <div className="grow"><h5>{routes[k].title}</h5><p style={{ margin: 0 }}>{routes[k].time} · {routes[k].stops.length} точки</p></div>
                <Icon name="chevronRight" size={20} className="muted" />
              </Link>
            ))}
          </>
        )}

        <div className="menu">
          <Link to="/onboarding/interests"><Icon name="headphones" size={20} /><span className="grow">Уровень аудиогида</span><span className="muted">{levelNames[state.level]}</span><Icon name="chevronRight" size={18} className="muted" /></Link>
          <button onClick={soon}><Icon name="globe" size={20} /><span className="grow">Язык</span><span className="muted">Русский</span><Icon name="chevronRight" size={18} className="muted" /></button>
          <button onClick={soon}><Icon name="camera" size={20} /><span className="grow">Распознавание по фото</span><span className="badge green">скоро</span></button>
          <button onClick={install}><Icon name="share" size={20} /><span className="grow">Установить приложение</span><Icon name="chevronRight" size={18} className="muted" /></button>
          <button onClick={() => { reset(); nav('/onboarding', { replace: true }) }}><Icon name="settings" size={20} /><span className="grow">Сбросить демо</span><Icon name="chevronRight" size={18} className="muted" /></button>
        </div>
        <p className="muted" style={{ textAlign: 'center', fontSize: 12 }}>CultCode · MVP-прототип · Санкт-Петербург, 2026<br /><a className="pink" href={asset('img/photos/CREDITS.md')} target="_blank" rel="noreferrer">Фото: Wikimedia Commons, лицензии CC</a></p>
        </div>
        </div>
        </div>
        <SiteFooter />
      </div>
      <TabBar />
    </>
  )
}
