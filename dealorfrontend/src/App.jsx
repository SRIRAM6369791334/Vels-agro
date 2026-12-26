import { useCallback, useEffect, useRef, useState } from 'react'
import { PartnerContext, partnerApi } from './partner'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import DashboardLayout from './layouts/DashboardLayout'
import Dashboard from './pages/Dashboard'
import Customers from './pages/Customers'
import Orders from './pages/Orders'
import Reports from './pages/Reports'
import Referrals from './pages/Referrals'
import Settings from './pages/Settings'

function App() {
  const [user, setUser] = useState(undefined)
  const [failure, setFailure] = useState(null)
  const authenticated = !!user
  const revision = useRef(0)
  const check = useCallback(async () => {
    const current = ++revision.current
    try {
      const account = await partnerApi('session')
      if (revision.current !== current) return
      setUser(account)
      setFailure(null)
    } catch (error) {
      if (revision.current !== current) return
      setUser(null)
      setFailure(error.status === 401 ? null : 'session')
    }
  }, [])
  useEffect(() => {
    check()
    const sync = e => { if (e.key === 'partner-session-change') check() }
    window.addEventListener('storage', sync)
    return () => { revision.current++; window.removeEventListener('storage', sync) }
  }, [check])
  useEffect(() => {
    if (!authenticated) return
    const refresh = () => { if (!document.hidden) check() }
    const timer = setInterval(refresh, 15000)
    window.addEventListener('focus', refresh)
    window.addEventListener('pageshow', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('pageshow', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [check, authenticated])

  function update(account) {
    revision.current++
    setUser(account)
    setFailure(null)
    localStorage.setItem('partner-session-change', String(Date.now()))
  }
  async function signIn(credentials) {
    update(await partnerApi('login', 'POST', credentials))
  }
  async function signOut() {
    revision.current++
    try {
      await partnerApi('logout', 'POST')
      update(null)
    } catch {
      setUser(null)
      setFailure('logout')
    }
  }
  if (failure) return <main role="alert">
    {failure === 'logout' ? 'Sign out failed. Retry to end this session.' : 'Could not verify your session.'}
    <button className="btn btn--primary" onClick={failure === 'logout' ? signOut : check}>Retry</button>
  </main>
  if (user === undefined) return <main role="status">Checking session…</main>
  const home = <Navigate to="/" replace />
  return (
    <PartnerContext.Provider value={{ user, signIn, signOut, check }}>
      <Routes>
        <Route path="/login" element={user ? home : <Login />} />
        <Route path="/" element={user ? <DashboardLayout key={user.id} /> : <Navigate to="/login" replace />}>
          <Route index element={<Dashboard />} />
          <Route path="customers" element={user?.permissions.includes('customers:read') ? <Customers /> : home} />
          <Route path="orders" element={<Orders />} />
          <Route path="reports" element={user?.permissions.includes('reports:read') ? <Reports /> : home} />
          <Route path="referrals" element={<Referrals />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={home} />
      </Routes>
    </PartnerContext.Provider>
  )
}

export default App
