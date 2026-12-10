import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import './styles/app.css'
import { StoreProvider, useStore } from './lib/store'
import { Interests, Welcome } from './screens/Onboarding'
import Home from './screens/Home'
import Search from './screens/Search'
import MapScreen from './screens/MapScreen'
import PlaceScreen from './screens/PlaceScreen'
import Assistant from './screens/Assistant'
import Audio from './screens/Audio'
import { Favorites, Profile } from './screens/Account'
import { SiteHeader } from './components/common'
import InstallPrompt from './components/InstallPrompt'

function RequireOnboarding({ children }: { children: ReactNode }) {
  const { state } = useStore()
  return state.onboarded ? <>{children}</> : <Navigate to="/onboarding" replace />
}

const guarded = (el: ReactNode) => <RequireOnboarding>{el}</RequireOnboarding>

// Шапка сайта видна только на десктопе (CSS) и не показывается на онбординге
function Header() {
  const { pathname } = useLocation()
  return pathname.startsWith('/onboarding') ? null : <SiteHeader />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <div className="device">
          <div className="app">
            <Header />
            <InstallPrompt />
            <Routes>
              <Route path="/onboarding" element={<Welcome />} />
              <Route path="/onboarding/interests" element={<Interests />} />
              <Route path="/home" element={guarded(<Home />)} />
              <Route path="/search" element={guarded(<Search />)} />
              <Route path="/map" element={guarded(<MapScreen />)} />
              <Route path="/place/:id" element={guarded(<PlaceScreen />)} />
              <Route path="/assistant" element={guarded(<Assistant />)} />
              <Route path="/audio/:id" element={guarded(<Audio />)} />
              <Route path="/favorites" element={guarded(<Favorites />)} />
              <Route path="/profile" element={guarded(<Profile />)} />
              <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes>
          </div>
        </div>
      </BrowserRouter>
    </StoreProvider>
  </StrictMode>,
)
