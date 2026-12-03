import { useState, useEffect, useRef } from 'react'
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  ShoppingCart,
  BarChart3,
  Gift,
  Search,
  Bell,
  Sun,
  Moon,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronDown,
  Settings,
  Menu,
  X,
  Check,
  Plus
} from 'lucide-react'
import {
  transitionTheme,
  slidePill,
  bindMagnetic,
  gsap
} from '../motion'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', routeKey: 'dashboard' },
  { to: '/customers', icon: Users, label: 'Customers', count: 7, routeKey: 'customers' },
  { to: '/orders', icon: ShoppingCart, label: 'Orders', count: 4, routeKey: 'orders' },
  { to: '/reports', icon: BarChart3, label: 'Reports', routeKey: 'reports' },
  { to: '/referrals', icon: Gift, label: 'Referrals', routeKey: 'referrals' },
]

const ACCENT_OPTIONS = ['pine', 'ochre', 'cobalt', 'ocean', 'graphite']

export default function DashboardLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  const [theme, setTheme] = useState(() => {
    return document.documentElement.dataset.theme || localStorage.getItem('Vels:theme') || 'light'
  })
  const [accent, setAccent] = useState(() => {
    return document.documentElement.dataset.accent || localStorage.getItem('Vels:accent') || 'pine'
  })
  const [isSideOpen, setIsSideOpen] = useState(() => {
    return localStorage.getItem('Vels:side') === '1'
  })
  const [searchOpen, setSearchOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false)
  const [prevPath, setPrevPath] = useState(location.pathname)
  const meMenuRef = useRef(null)

  // Sliding pill & knob refs
  const themeSwRef = useRef(null)
  const themeKnobRef = useRef(null)
  const tabsTrackRef = useRef(null)
  const tabsPillRef = useRef(null)
  const navTrackRef = useRef(null)
  const navPillRef = useRef(null)

  // React-recommended pattern for closing menus on route change without cascading effects
  if (location.pathname !== prevPath) {
    setPrevPath(location.pathname)
    if (mobileDrawerOpen) setMobileDrawerOpen(false)
    if (userMenuOpen) setUserMenuOpen(false)
  }

  // Handle Theme switching (Light / Dark)
  const toggleTheme = (newTheme) => {
    setTheme(newTheme)
    document.documentElement.dataset.theme = newTheme
    localStorage.setItem('Vels:theme', newTheme)
  }

  // Circular ripple theme transition with GSAP icon rotation
  const handleThemeSwitch = (triggerEl, newTheme) => {
    if (theme === newTheme) return
    const el = triggerEl?.currentTarget ?? triggerEl
    const svg = el?.querySelector ? el.querySelector('svg') : null
    if (svg) {
      gsap.fromTo(svg, { rotation: -90 }, { rotation: 0, duration: 0.6, ease: 'back.out(2)' })
    }
    transitionTheme(el, () => toggleTheme(newTheme))
  }

  // Handle Accent switching (pine | ochre | cobalt | ocean | graphite)
  const changeAccent = (newAccent) => {
    setAccent(newAccent)
    document.documentElement.dataset.accent = newAccent
    localStorage.setItem('Vels:accent', newAccent)
  }

  // Handle Rail Toggle (Expanded / Collapsed)
  const toggleSidebar = () => {
    const nextState = !isSideOpen
    setIsSideOpen(nextState)
    if (nextState) {
      document.documentElement.classList.add('side-open')
      localStorage.setItem('Vels:side', '1')
    } else {
      document.documentElement.classList.remove('side-open')
      localStorage.setItem('Vels:side', '0')
    }
  }

  // Sync dataset on documentElement
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.dataset.accent = accent
  }, [theme, accent])

  // Sliding knob behind theme switcher
  useEffect(() => {
    if (themeSwRef.current && themeKnobRef.current) {
      const activeBtn = themeSwRef.current.querySelector('.theme-sw__btn.active')
      if (activeBtn) {
        slidePill(themeKnobRef.current, themeSwRef.current, activeBtn, true, 999)
      }
    }
  }, [theme, isSideOpen])

  // Sliding pill behind top header tabs & navigation rail
  useEffect(() => {
    if (tabsTrackRef.current && tabsPillRef.current) {
      const activeTab = tabsTrackRef.current.querySelector('.tab.active')
      if (activeTab) {
        slidePill(tabsPillRef.current, tabsTrackRef.current, activeTab, true, 999)
      }
    }

    if (navTrackRef.current && navPillRef.current) {
      const activeNavItem = navTrackRef.current.querySelector('.nav__item.active')
      if (activeNavItem) {
        slidePill(navPillRef.current, navTrackRef.current, activeNavItem, true, isSideOpen ? 16 : 20)
      }
    }
  }, [location.pathname, isSideOpen])

  // Magnetic CTA buttons physics & initial pill alignments
  useEffect(() => {
    const unbind = bindMagnetic('.magnetic')
    const syncAllPills = (animate = false) => {
      if (themeSwRef.current && themeKnobRef.current) {
        const activeBtn = themeSwRef.current.querySelector('.theme-sw__btn.active')
        if (activeBtn) slidePill(themeKnobRef.current, themeSwRef.current, activeBtn, animate, 999)
      }
      if (tabsTrackRef.current && tabsPillRef.current) {
        const activeTab = tabsTrackRef.current.querySelector('.tab.active')
        if (activeTab) slidePill(tabsPillRef.current, tabsTrackRef.current, activeTab, animate, 999)
      }
      if (navTrackRef.current && navPillRef.current) {
        const activeNavItem = navTrackRef.current.querySelector('.nav__item.active')
        if (activeNavItem) slidePill(navPillRef.current, navTrackRef.current, activeNavItem, animate, isSideOpen ? 16 : 20)
      }
    }

    // Sync immediately and after brief layout pass
    syncAllPills(false)
    const t = setTimeout(() => syncAllPills(false), 50)
    window.addEventListener('resize', syncAllPills)
    return () => {
      unbind()
      clearTimeout(t)
      window.removeEventListener('resize', syncAllPills)
    }
  }, [isSideOpen])

  // Auto-sync React state with external changes to documentElement dataset (e.g. from Settings page)
  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'attributes') {
          if (m.attributeName === 'data-accent') {
            const nextAccent = document.documentElement.dataset.accent
            if (nextAccent && nextAccent !== accent) setAccent(nextAccent)
          }
          if (m.attributeName === 'data-theme') {
            const nextTheme = document.documentElement.dataset.theme
            if (nextTheme && nextTheme !== theme) setTheme(nextTheme)
          }
        }
      }
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-accent', 'data-theme']
    })
    return () => observer.disconnect()
  }, [accent, theme])

  // Click outside to close user menu & keyboard shortcuts (⌘K / Esc)
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (meMenuRef.current && !meMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false)
      }
    }
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((prev) => !prev)
      }
      if (e.key === 'Escape') {
        setSearchOpen(false)
        setUserMenuOpen(false)
        setMobileDrawerOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <div className="app">
      {/* ========================================================
          TOP HEADER (EXACT VELS ADMIN PANEL TOP)
         ======================================================== */}
      <header className="top">
        {/* Mobile Hamburger Drawer Trigger */}
        <button
          type="button"
          className="ibtn mobile-menu-btn"
          onClick={() => setMobileDrawerOpen(true)}
          aria-label="Open mobile navigation drawer"
          title="Open Menu"
        >
          <Menu size={20} />
        </button>

        {/* Brand */}
        <NavLink to="/" className="brand" aria-label="Vels Dealer Portal">
          <span className="brand__mark">
            <img src="/brand/vels_logo_512.png" alt="Vels Agro Logo" className="brand__logo" />
          </span>
          <span className="brand__text">
            <b>Vels</b>
            <small>Dealer & Mechanic Hub</small>
          </span>
        </NavLink>

        {/* Central Track Tabs */}
        <nav className="tabs">
          <div className="tabs__track" ref={tabsTrackRef}>
            <span className="tabs__pill" aria-hidden="true" ref={tabsPillRef} />
            {navItems.map((item) => {
              const isActive = location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to))
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`tab ${isActive ? 'active' : ''}`}
                >
                  <item.icon size={15} style={{ strokeWidth: 2 }} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </div>
        </nav>

        {/* Top Tools */}
        <div className="top__tools">
          {/* Quick CTA New Order */}
          <NavLink
            to="/orders"
            className="btn btn--primary top__new magnetic"
            title="Create New Order"
          >
            <Plus size={16} />
            <span>New</span>
          </NavLink>

          {/* Search Trigger */}
          <button
            type="button"
            className="finder-btn magnetic"
            onClick={() => setSearchOpen(true)}
            aria-label="Search records"
          >
            <Search size={16} />
            <span>Search</span>
            <kbd>⌘K</kbd>
          </button>

          {/* Top Header Gear Icon (.top__gear) -> Settings */}
          <NavLink
            to="/settings"
            className={({ isActive }) => `ibtn top__gear ${isActive ? 'active' : ''}`}
            title="Settings & Dealership Configuration"
            aria-label="Settings"
          >
            <Settings size={18} />
          </NavLink>

          {/* Notifications */}
          <button
            type="button"
            className="ibtn"
            onClick={() => alert('All shipments & mechanic payouts are up to date.')}
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className="dot-badge" />
          </button>

          {/* User Profile Pill & Dropdown (.me-wrapper) */}
          <div className="me-wrapper" ref={meMenuRef}>
            <button
              type="button"
              className={`me ${userMenuOpen ? 'me--open' : ''}`}
              onClick={() => setUserMenuOpen((prev) => !prev)}
              aria-label="Account & settings menu"
              aria-expanded={userMenuOpen}
              title="Account & Settings"
            >
              <div className="me__avatar">VP</div>
              <div className="me__txt">
                <b>Vels Partner</b>
                <small>Dealer & Mech. Hub</small>
              </div>
              <ChevronDown size={14} color="var(--muted)" className={`me__chevron ${userMenuOpen ? 'rotated' : ''}`} />
            </button>

            {userMenuOpen && (
              <div className="me-dropdown" role="menu">
                <div className="me-dropdown__header">
                  <div className="me__avatar" style={{ width: 40, height: 40, fontSize: 14 }}>VP</div>
                  <div>
                    <b>Vels Agro Partner</b>
                    <small>dealer.hub@velsagro.com</small>
                  </div>
                </div>

                <div className="me-dropdown__divider" />

                <button
                  type="button"
                  className="me-dropdown__item"
                  onClick={() => {
                    navigate('/settings')
                    setUserMenuOpen(false)
                  }}
                >
                  <Settings size={16} color="var(--primary)" />
                  <span>Settings & Preferences</span>
                </button>

                <button
                  type="button"
                  className="me-dropdown__item"
                  onClick={(e) => {
                    const nextTheme = theme === 'dark' ? 'light' : 'dark'
                    handleThemeSwitch(e, nextTheme)
                  }}
                >
                  {theme === 'dark' ? <Sun size={16} color="var(--ochre)" /> : <Moon size={16} color="var(--sky)" />}
                  <span>Switch to {theme === 'dark' ? 'Light' : 'Dark'} Mode</span>
                </button>

                {/* Quick Accent Selector */}
                <div className="me-dropdown__accents">
                  <span className="me-dropdown__accents-label">Accent Theme</span>
                  <div className="accents">
                    {ACCENT_OPTIONS.map((acc) => (
                      <button
                        key={acc}
                        type="button"
                        className="accent-sw"
                        data-accent-sw={acc}
                        aria-checked={accent === acc}
                        onClick={() => changeAccent(acc)}
                        title={`Accent ${acc}`}
                      >
                        <Check className="ico" size={14} />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="me-dropdown__divider" />

                <button
                  type="button"
                  className="me-dropdown__item me-dropdown__item--danger"
                  onClick={() => {
                    setUserMenuOpen(false)
                    navigate('/login')
                  }}
                >
                  <LogOut size={16} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ========================================================
          LEFT NAVIGATION RAIL (EXACT VELS RAIL)
         ======================================================== */}
      <aside className="rail" aria-label="Navigation Rail">
        {/* Light / Dark Mode Switch */}
        <div className="theme-sw" role="group" aria-label="Theme Switcher" ref={themeSwRef}>
          <span className="theme-sw__knob" aria-hidden="true" ref={themeKnobRef} />
          <button
            type="button"
            className={`theme-sw__btn ${theme === 'light' ? 'active' : ''}`}
            aria-pressed={theme === 'light'}
            onClick={(e) => handleThemeSwitch(e, 'light')}
            aria-label="Light mode"
            title="Light mode"
          >
            <Sun size={18} />
          </button>
          <button
            type="button"
            className={`theme-sw__btn ${theme === 'dark' ? 'active' : ''}`}
            aria-pressed={theme === 'dark'}
            onClick={(e) => handleThemeSwitch(e, 'dark')}
            aria-label="Dark mode"
            title="Dark mode"
          >
            <Moon size={18} />
          </button>
        </div>

        {/* Main Navigation Track */}
        <nav className="nav">
          <div className="nav__track" ref={navTrackRef}>
            <span className="nav__pill" aria-hidden="true" ref={navPillRef} />
            {navItems.map((item) => {
              const isActive = location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to))
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`nav__item ${isActive ? 'active' : ''}`}
                  title={item.label}
                >
                  <item.icon size={20} style={{ strokeWidth: 1.8 }} />
                  <span>{item.label}</span>
                  {item.count && <b className="nav__count">{item.count}</b>}
                </NavLink>
              )
            })}

            {/* Settings Nav Item in Rail */}
            <NavLink
              to="/settings"
              className={({ isActive }) => `nav__item ${isActive ? 'active' : ''}`}
              title="Settings"
            >
              <Settings size={20} style={{ strokeWidth: 1.8 }} />
              <span>Settings</span>
            </NavLink>
          </div>
        </nav>

        {/* Rail Footer (Toggle Rail & Logout) */}
        <div className="rail__foot">
          <button
            type="button"
            className="nav__item rail__toggle"
            onClick={toggleSidebar}
            title={isSideOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          >
            {isSideOpen ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}
            <span>{isSideOpen ? 'Collapse' : 'Expand'}</span>
          </button>

          <button
            type="button"
            className="nav__item"
            onClick={() => navigate('/login')}
            title="Sign out / Switch account"
            style={{ color: 'var(--rose)' }}
          >
            <LogOut size={19} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ========================================================
          MAIN VIEW CONTAINER
         ======================================================== */}
      <main className="main" id="main">
        <Outlet />
      </main>

      {/* ========================================================
          MOBILE NAVIGATION DRAWER
         ======================================================== */}
      {mobileDrawerOpen && (
        <div className="mobile-drawer-overlay" onClick={() => setMobileDrawerOpen(false)}>
          <aside
            className="mobile-drawer-panel"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Mobile Navigation Drawer"
          >
            {/* Drawer Header */}
            <div className="mobile-drawer-head">
              <div className="brand" style={{ padding: 0 }}>
                <span className="brand__mark" style={{ width: 44, height: 44 }}>
                  <img src="/brand/vels_logo_512.png" alt="Vels" className="brand__logo" />
                </span>
                <div className="brand__text">
                  <b>Vels</b>
                  <small>Dealer & Mech. Hub</small>
                </div>
              </div>
              <button
                type="button"
                className="ibtn"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>

            {/* Theme switcher in drawer */}
            <div className="mobile-drawer-section">
              <div className="mobile-drawer-label">Theme Mode</div>
              <div className="mobile-theme-sw">
                <button
                  type="button"
                  className={`mobile-theme-btn ${theme === 'light' ? 'active' : ''}`}
                  onClick={(e) => handleThemeSwitch(e, 'light')}
                >
                  <Sun size={16} />
                  <span>Light</span>
                </button>
                <button
                  type="button"
                  className={`mobile-theme-btn ${theme === 'dark' ? 'active' : ''}`}
                  onClick={(e) => handleThemeSwitch(e, 'dark')}
                >
                  <Moon size={16} />
                  <span>Dark</span>
                </button>
              </div>
            </div>

            {/* Accent switcher in drawer */}
            <div className="mobile-drawer-section">
              <div className="mobile-drawer-label">Accent Color</div>
              <div className="accents">
                {ACCENT_OPTIONS.map((acc) => (
                  <button
                    key={acc}
                    type="button"
                    className="accent-sw"
                    data-accent-sw={acc}
                    aria-checked={accent === acc}
                    onClick={() => changeAccent(acc)}
                    title={`Accent ${acc}`}
                  >
                    <Check className="ico" size={14} />
                  </button>
                ))}
              </div>
            </div>

            <div className="mobile-drawer-divider" />

            {/* Navigation Items in Drawer */}
            <nav className="mobile-drawer-nav">
              {navItems.map((item) => {
                const isActive = location.pathname === item.to || (item.to !== '/' && location.pathname.startsWith(item.to))
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={`mobile-nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => setMobileDrawerOpen(false)}
                  >
                    <item.icon size={19} />
                    <span>{item.label}</span>
                    {item.count && <b className="nav__count">{item.count}</b>}
                  </NavLink>
                )
              })}

              {/* Settings Nav link in mobile drawer */}
              <NavLink
                to="/settings"
                className={`mobile-nav-item ${location.pathname.startsWith('/settings') ? 'active' : ''}`}
                onClick={() => setMobileDrawerOpen(false)}
              >
                <Settings size={19} />
                <span>Settings</span>
              </NavLink>
            </nav>

            {/* Drawer Footer */}
            <div className="mobile-drawer-footer">
              <button
                type="button"
                className="mobile-nav-item mobile-nav-item--logout"
                onClick={() => {
                  setMobileDrawerOpen(false)
                  navigate('/login')
                }}
              >
                <LogOut size={19} />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ========================================================
          QUICK SEARCH MODAL (CMD+K)
         ======================================================== */}
      {searchOpen && (
        <div className="modal-overlay" onClick={() => setSearchOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 500, padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid var(--line)', paddingBottom: 14 }}>
              <Search size={20} color="var(--primary)" />
              <input
                autoFocus
                placeholder="Jump to customers, orders, reports or referrals..."
                style={{
                  width: '100%',
                  border: 0,
                  outline: 0,
                  background: 'transparent',
                  font: 'inherit',
                  fontSize: 16,
                  color: 'var(--text)'
                }}
              />
              <kbd style={{ fontSize: 11, background: 'var(--surface-2)', border: '1px solid var(--line-2)', padding: '2px 6px', borderRadius: 4, color: 'var(--muted)' }}>
                ESC
              </kbd>
            </div>

            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div
                onClick={() => { navigate('/customers'); setSearchOpen(false) }}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, cursor: 'pointer', background: 'var(--well)' }}
              >
                <Users size={16} color="var(--primary)" />
                <span style={{ fontWeight: 600, fontSize: 14 }}>Search Onboarded Customers & Fleets</span>
              </div>
              <div
                onClick={() => { navigate('/orders'); setSearchOpen(false) }}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, cursor: 'pointer' }}
              >
                <ShoppingCart size={16} color="var(--primary)" />
                <span style={{ fontWeight: 600, fontSize: 14 }}>Track Orders & Spare Parts Dispatches</span>
              </div>
              <div
                onClick={() => { navigate('/referrals'); setSearchOpen(false) }}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, cursor: 'pointer' }}
              >
                <Gift size={16} color="var(--primary)" />
                <span style={{ fontWeight: 600, fontSize: 14 }}>Mechanic Referral Codes & Payouts</span>
              </div>
              <div
                onClick={() => { navigate('/settings'); setSearchOpen(false) }}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, cursor: 'pointer' }}
              >
                <Settings size={16} color="var(--primary)" />
                <span style={{ fontWeight: 600, fontSize: 14 }}>Dealership & Workshop Settings</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
