import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import {
  Activity, AlertTriangle, Archive, Bell, BriefcaseBusiness, Building2,
  CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleGauge,
  ClipboardCheck, Clock3, Download, Edit3, Factory, FileText, Filter, Gauge,
  LayoutDashboard, Menu, MessageSquareText, PackageCheck, Plus, Search, Settings,
  ShieldCheck, ShoppingCart, Trash2, Users, Wrench, X, Zap
} from 'lucide-react'
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts'
import { jsPDF } from 'jspdf'
import './App.css'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
const apiUrl = path => `${API_BASE_URL}${path}`

const navItems = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/projects', label: 'Program & Project Tracking', icon: BriefcaseBusiness },
  { path: '/production', label: 'Production Visibility', icon: Factory },
  { path: '/quality', label: 'Quality Management', icon: ShieldCheck },
  { path: '/supply', label: 'Supply Chain & Materials', icon: ShoppingCart },
  { path: '/service', label: 'After-Sales Service', icon: Wrench },
  { path: '/documents', label: 'Collaboration & Documents', icon: FileText },
  { path: '/analytics', label: 'Analytics & Reports', icon: CircleGauge },
  { path: '/integrations', label: 'Integrations', icon: Zap },
  { path: '/settings', label: 'Settings', icon: Settings },
]

const moduleConfig = {
  projects: {
    title: 'Program & Project Tracking',
    subtitle: 'Portfolio health, milestones, NPI stage gates and engineering changes',
    addLabel: 'Add Project',
    entity: 'projects',
    fields: [
      { key: 'name', label: 'Project name', required: true },
      { key: 'code', label: 'Project code', required: true },
      { key: 'customer', label: 'Customer', required: true },
      { key: 'owner', label: 'Project owner', required: true },
      { key: 'status', label: 'Health status', type: 'select', options: ['Green', 'Yellow', 'Red'], required: true },
      { key: 'stage', label: 'NPI stage', type: 'select', options: ['Concept', 'Design', 'Prototype', 'Validation', 'Launch'] },
      { key: 'due', label: 'Target date', type: 'date', required: true },
    ],
    columns: [
      { key: 'code', label: 'ID' }, { key: 'name', label: 'Project' }, { key: 'customer', label: 'Customer' },
      { key: 'owner', label: 'Owner' }, { key: 'status', label: 'Health', type: 'badge' },
      { key: 'stage', label: 'NPI Stage' }, { key: 'due', label: 'Target' },
    ],
    seed: [
      { id: 1, name: 'AeroDrive Actuator', code: 'PRJ-2401', customer: 'AeroDynamics', owner: 'Maya Chen', status: 'Green', stage: 'Validation', due: '2026-03-28' },
      { id: 2, name: 'EV Thermal Module', code: 'PRJ-2408', customer: 'Volt Motors', owner: 'James Wright', status: 'Yellow', stage: 'Prototype', due: '2026-02-14' },
      { id: 3, name: 'Railway Control Unit', code: 'PRJ-2512', customer: 'Metro Rail', owner: 'Priya Shah', status: 'Red', stage: 'Design', due: '2026-01-30' },
      { id: 4, name: 'Surgical Pump Assembly', code: 'PRJ-2518', customer: 'MedNova', owner: 'Daniel Kim', status: 'Green', stage: 'Launch', due: '2026-04-12' },
    ],
  },
  production: {
    title: 'Production Visibility',
    subtitle: 'Work orders, line performance, WIP, yield and machine status',
    addLabel: 'Add Work Order',
    entity: 'production',
    fields: [
      { key: 'name', label: 'Work order', required: true },
      { key: 'code', label: 'WO number', required: true },
      { key: 'site', label: 'Site', type: 'select', options: ['Detroit', 'Austin', 'Pune'], required: true },
      { key: 'shift', label: 'Shift', type: 'select', options: ['Shift A', 'Shift B', 'Shift C'], required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['Running', 'Scheduled', 'On Hold', 'Complete'], required: true },
      { key: 'quantity', label: 'Quantity', type: 'number', required: true },
    ],
    columns: [
      { key: 'code', label: 'WO Number' }, { key: 'name', label: 'Operation' }, { key: 'site', label: 'Site' },
      { key: 'shift', label: 'Shift' }, { key: 'status', label: 'Status', type: 'badge' }, { key: 'quantity', label: 'Qty' },
    ],
    seed: [
      { id: 1, name: 'Rotor Housing Machining', code: 'WO-84021', site: 'Detroit', shift: 'Shift A', status: 'Running', quantity: 240 },
      { id: 2, name: 'Battery Frame Assembly', code: 'WO-84028', site: 'Austin', shift: 'Shift B', status: 'Scheduled', quantity: 180 },
      { id: 3, name: 'Valve Leak Test', code: 'WO-84035', site: 'Pune', shift: 'Shift A', status: 'On Hold', quantity: 95 },
      { id: 4, name: 'Gearbox Final Assembly', code: 'WO-84042', site: 'Detroit', shift: 'Shift C', status: 'Complete', quantity: 320 },
    ],
  },
  quality: {
    title: 'Quality Management & Compliance',
    subtitle: 'NCR, CAPA, audits, certifications and control analytics',
    addLabel: 'Add NCR',
    entity: 'quality',
    fields: [
      { key: 'name', label: 'Issue title', required: true },
      { key: 'code', label: 'Record number', required: true },
      { key: 'type', label: 'Type', type: 'select', options: ['NCR', 'CAPA', 'Audit', 'Calibration'] },
      { key: 'owner', label: 'Owner', required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['Open', 'In Progress', 'Under Review', 'Closed'], required: true },
      { key: 'due', label: 'Due date', type: 'date' },
    ],
    columns: [
      { key: 'code', label: 'Record' }, { key: 'name', label: 'Issue / Activity' }, { key: 'type', label: 'Type' },
      { key: 'owner', label: 'Owner' }, { key: 'status', label: 'Status', type: 'badge' }, { key: 'due', label: 'Due' },
    ],
    seed: [
      { id: 1, name: 'Bearing bore outside drawing tolerance', code: 'NCR-6081', type: 'NCR', owner: 'R. Patel', status: 'Open', due: '2026-01-12' },
      { id: 2, name: 'Supplier weld discoloration', code: 'CAPA-124', type: 'CAPA', owner: 'S. Morgan', status: 'In Progress', due: '2026-01-18' },
      { id: 3, name: 'IATF surveillance audit', code: 'AUD-2026-04', type: 'Audit', owner: 'L. Evans', status: 'Under Review', due: '2026-02-03' },
      { id: 4, name: 'CMM annual calibration', code: 'CAL-771', type: 'Calibration', owner: 'D. Kim', status: 'Closed', due: '2026-01-05' },
    ],
  },
  supply: {
    title: 'Supply Chain & Materials',
    subtitle: 'Suppliers, purchase orders, inventory, shipments and forecast',
    addLabel: 'Add Supplier',
    entity: 'supply',
    fields: [
      { key: 'name', label: 'Supplier / item name', required: true },
      { key: 'code', label: 'Reference number', required: true },
      { key: 'category', label: 'Category', type: 'select', options: ['Supplier', 'Purchase Order', 'Inventory', 'Shipment'] },
      { key: 'owner', label: 'Planner / contact', required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['On Track', 'At Risk', 'Delayed', 'Received', 'Available'] },
      { key: 'quantity', label: 'Quantity', type: 'number' },
    ],
    columns: [
      { key: 'code', label: 'Reference' }, { key: 'name', label: 'Supplier / Item' }, { key: 'category', label: 'Category' },
      { key: 'owner', label: 'Owner' }, { key: 'status', label: 'Status', type: 'badge' }, { key: 'quantity', label: 'Qty' },
    ],
    seed: [
      { id: 1, name: 'Precision Alloys Ltd.', code: 'SUP-1044', category: 'Supplier', owner: 'A. Greene', status: 'On Track', quantity: null },
      { id: 2, name: 'Aluminum 6061-T6', code: 'PO-33281', category: 'Purchase Order', owner: 'N. Brown', status: 'Delayed', quantity: 2400 },
      { id: 3, name: 'Servo Motor A7', code: 'LOT-8821', category: 'Inventory', owner: 'P. Singh', status: 'At Risk', quantity: 86 },
      { id: 4, name: 'Detroit to Austin Freight', code: 'SHP-9194', category: 'Shipment', owner: 'K. Lewis', status: 'On Track', quantity: 18 },
    ],
  },
  service: {
    title: 'After-Sales Service',
    subtitle: 'RMA requests, repairs, warranty, spare parts and EOL notices',
    addLabel: 'Create RMA',
    entity: 'service',
    fields: [
      { key: 'name', label: 'Service title', required: true },
      { key: 'code', label: 'Case / RMA number', required: true },
      { key: 'customer', label: 'Customer', required: true },
      { key: 'type', label: 'Type', type: 'select', options: ['RMA', 'Repair', 'Warranty', 'Spare Part', 'EOL'] },
      { key: 'status', label: 'Status', type: 'select', options: ['New', 'Diagnosing', 'Awaiting Approval', 'Repairing', 'Complete'] },
      { key: 'due', label: 'Due date', type: 'date' },
    ],
    columns: [
      { key: 'code', label: 'Case' }, { key: 'name', label: 'Request' }, { key: 'customer', label: 'Customer' },
      { key: 'type', label: 'Type' }, { key: 'status', label: 'Status', type: 'badge' }, { key: 'due', label: 'Due' },
    ],
    seed: [
      { id: 1, name: 'Servo controller intermittent fault', code: 'RMA-2621', customer: 'Helix Energy', type: 'RMA', status: 'Diagnosing', due: '2026-01-16' },
      { id: 2, name: 'Pump motor bearing replacement', code: 'REP-1184', customer: 'MedNova', type: 'Repair', status: 'Repairing', due: '2026-01-10' },
      { id: 3, name: 'Warranty claim - seal failure', code: 'WAR-904', customer: 'AeroDynamics', type: 'Warranty', status: 'Awaiting Approval', due: '2026-01-14' },
      { id: 4, name: 'Legacy controller EOL notice', code: 'EOL-77', customer: 'Metro Rail', type: 'EOL', status: 'New', due: '2026-06-30' },
    ],
  },
  documents: {
    title: 'Collaboration & Documents',
    subtitle: 'Controlled documents, engineering viewers, threads and approvals',
    addLabel: 'Upload Document',
    entity: 'documents',
    fields: [
      { key: 'name', label: 'Document name', required: true },
      { key: 'code', label: 'Document number', required: true },
      { key: 'category', label: 'Category', type: 'select', options: ['Drawing', 'Specification', 'Test Plan', 'SOP', 'Report'] },
      { key: 'owner', label: 'Owner', required: true },
      { key: 'status', label: 'Status', type: 'select', options: ['Draft', 'In Review', 'Approved', 'Rejected'] },
      { key: 'revision', label: 'Revision', required: true },
    ],
    columns: [
      { key: 'code', label: 'Document No.' }, { key: 'name', label: 'Name' }, { key: 'category', label: 'Category' },
      { key: 'revision', label: 'Rev' }, { key: 'owner', label: 'Owner' }, { key: 'status', label: 'Status', type: 'badge' },
    ],
    seed: [
      { id: 1, name: 'Actuator Assembly Drawing', code: 'DWG-44021', category: 'Drawing', owner: 'M. Chen', status: 'Approved', revision: 'C' },
      { id: 2, name: 'Incoming Quality Plan', code: 'QPL-182', category: 'Test Plan', owner: 'R. Patel', status: 'In Review', revision: 'B' },
      { id: 3, name: 'Battery Module Specification', code: 'SPEC-771', category: 'Specification', owner: 'J. Wright', status: 'Approved', revision: 'A' },
      { id: 4, name: 'NPI Gate Review Checklist', code: 'SOP-302', category: 'SOP', owner: 'P. Shah', status: 'Draft', revision: '—' },
    ],
  },
}

function useStoredList(key, seed) {
  const [items, setItemsState] = useState(() => {
    try {
      const saved = localStorage.getItem(`factoryiq.${key}`)
      return saved ? JSON.parse(saved) : seed
    } catch {
      return seed
    }
  })
  useEffect(() => {
    let active = true
    fetch(apiUrl(`/api/data/${key}`))
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (active && Array.isArray(data?.items) && data.items.length > 0) setItemsState(data.items)
      })
      .catch(() => {})
    return () => { active = false }
  }, [key])
  function setItems(update) {
    setItemsState(previous => {
      const next = typeof update === 'function' ? update(previous) : update
      localStorage.setItem(`factoryiq.${key}`, JSON.stringify(next))
      fetch(apiUrl(`/api/data/${key}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: next }),
      }).catch(() => {})
      return next
    })
  }
  return [items, setItems]
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}

function AppShell() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const [authenticated, setAuthenticated] = useState(() => sessionStorage.getItem('factoryiq.authenticated') === 'true')
  const [profile, setProfile] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('factoryiq.profile')) || {
        name: 'Pogaku Prudhvi',
        role: 'Customer - Supply Chain',
        initials: 'PP',
      }
    } catch {
      return { name: 'Pogaku Prudhvi', role: 'Customer - Supply Chain', initials: 'PP' }
    }
  })
  useEffect(() => {
    document.documentElement.dataset.theme = 'navy-steel'
  }, [])
  useEffect(() => {
    fetch(apiUrl('/api/profile'))
      .then(response => response.ok ? response.json() : null)
      .then(data => {
        if (!data) return
        const selectedRole = localStorage.getItem('factoryiq.role')
        if (selectedRole) {
          const nextProfile = { ...data, role: selectedRole }
          setProfile(nextProfile)
          sessionStorage.setItem('factoryiq.profile', JSON.stringify(nextProfile))
        }
      })
      .catch(() => {})
  }, [authenticated])

  if (!authenticated) {
    return <LoginPage onLogin={() => setAuthenticated(true)} />
  }

  function logout() {
    sessionStorage.removeItem('factoryiq.authenticated')
    sessionStorage.removeItem('factoryiq.profile')
    setAuthenticated(false)
  }

  function isAllowed(path) {
    const role = profile.role
    if (role === 'Customer - Supply Chain') return ['/', '/projects', '/supply', '/documents', '/analytics', '/integrations', '/settings'].includes(path)
    if (role === 'Customer - Quality') return ['/', '/projects', '/quality', '/documents', '/analytics', '/integrations', '/settings'].includes(path)
    if (role === 'Customer - Engineering') return ['/', '/projects', '/documents', '/analytics', '/settings'].includes(path)
    if (role === 'Customer - Program Management') return ['/', '/projects', '/documents', '/analytics', '/settings'].includes(path)
    if (role === 'Customer Success / Account') return ['/','/projects','/supply','/service','/documents','/analytics','/integrations','/settings'].includes(path)
    return true
  }

  return (
    <div className={`app-shell ${collapsed ? 'collapsed' : ''}`}>
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="brand">
          <img className="brand-mark brand-logo" src="/nexgile-logo.png" alt="Nexgile" />
          <div className="brand-text"><strong>FactoryIQ</strong><span>TECHNOLOGIES</span></div>
          <button className="icon-button close-mobile" onClick={() => setMobileOpen(false)}><X size={18} /></button>
        </div>
        <nav className="side-nav">
          {navItems.filter(({ path }) => isAllowed(path)).map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === '/'} onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Icon size={19} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="avatar">{profile.initials}</div>
          <div className="footer-user"><strong>{profile.name}</strong><span>{profile.role}</span></div>
        </div>
      </aside>
      {mobileOpen && <button className="scrim" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
      <div className="main-area">
        <Topbar profile={profile} onLogout={logout} onMenu={() => setMobileOpen(true)} onCollapse={() => setCollapsed(!collapsed)} />
        <main className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            {Object.keys(moduleConfig).map(key => (
              <Route key={key} path={`/${key}`} element={isAllowed(`/${key}`)
                ? <ModulePage key={`${key}${location.search}`} moduleKey={key} />
                : <AccessDenied />} />
            ))}
            <Route path="/analytics" element={isAllowed('/analytics') ? <AnalyticsPage /> : <AccessDenied />} />
            <Route path="/integrations" element={isAllowed('/integrations') ? <IntegrationsPage /> : <AccessDenied />} />
            <Route path="/settings" element={isAllowed('/settings') ? (
              <SettingsPage onRoleChange={(role) => {
                setProfile(previous => {
                  const nextProfile = { ...previous, role }
                  sessionStorage.setItem('factoryiq.profile', JSON.stringify(nextProfile))
                  return nextProfile
                })
              }} />
            ) : <AccessDenied />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </div>
  )
}

function Topbar({ profile, onLogout, onMenu, onCollapse }) {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const notifications = [
    'NCR-6081 requires immediate containment',
    'PO-33281 is 3 days behind schedule',
    'ISO 9001 certificate renewal due in 42 days',
  ]
  useEffect(() => {
    function handleShortcut(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        document.querySelector('.global-search input')?.focus()
      }
      if (event.key === 'Escape') {
        setNotificationsOpen(false)
        setProfileOpen(false)
      }
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])
  function submitSearch(e) {
    e.preventDefault()
    const term = search.trim()
    if (!term) return
    const lower = term.toLowerCase()
    let destination = '/projects'
    if (lower.includes('supplier') || lower.includes('aluminum') || lower.includes('po-') || lower.includes('shipment') || lower.includes('inventory')) destination = '/supply'
    else if (lower.includes('ncr') || lower.includes('quality') || lower.includes('audit') || lower.includes('capa')) destination = '/quality'
    else if (lower.includes('document') || lower.includes('drawing') || lower.includes('spec')) destination = '/documents'
    else if (lower.includes('rma') || lower.includes('repair') || lower.includes('warranty') || lower.includes('service')) destination = '/service'
    else if (lower.includes('work order') || lower.includes('wo-') || lower.includes('production')) destination = '/production'
    navigate(`${destination}?search=${encodeURIComponent(term)}`)
  }
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-button menu-button" onClick={onMenu}><Menu size={20} /></button>
        <button className="icon-button collapse-button" onClick={onCollapse}><ChevronLeft size={18} /></button>
        <form className="global-search" onSubmit={submitSearch}>
          <Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search projects, work orders, suppliers..." />
          <kbd>⌘ K</kbd>
        </form>
      </div>
      <div className="topbar-actions">
        <button className="icon-button notification-button" onClick={() => setNotificationsOpen(!notificationsOpen)}>
          <Bell size={19} /><span className="alert-dot" />
        </button>
        {notificationsOpen && (
          <div className="popover notifications-popover">
            <div className="popover-heading"><strong>Notifications</strong><button onClick={() => setNotificationsOpen(false)}><X size={15} /></button></div>
            {notifications.map((item, i) => (
              <button className="notification-row" key={item} onClick={() => { setNotificationsOpen(false); navigate(i === 0 ? '/quality' : i === 1 ? '/supply' : '/quality') }}>
                <span className={`notice-icon ${i === 1 ? 'amber' : ''}`}><AlertTriangle size={15} /></span>
                <span>{item}<small>{i + 12} min ago</small></span>
              </button>
            ))}
          </div>
        )}
        <div className="profile-wrap">
          <button className="profile-button" onClick={() => setProfileOpen(!profileOpen)}>
            <div className="avatar">{profile.initials}</div><span><strong>{profile.name}</strong><small>{profile.role}</small></span><ChevronDown size={15} />
          </button>
          {profileOpen && (
            <div className="popover profile-popover">
              <button onClick={() => { setProfileOpen(false); navigate('/settings') }}>Profile settings</button>
              <button onClick={() => { setProfileOpen(false); navigate('/settings') }}>Role & permissions</button>
              <button onClick={() => { setProfileOpen(false); window.location.reload() }}>Refresh session</button>
              <button className="sign-out" onClick={() => { setProfileOpen(false); onLogout() }}>Sign out</button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function LoginPage({ onLogin }) {
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  return (
    <div className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand">
          <div><strong>FactoryIQ</strong><span>TECHNOLOGIES</span></div>
        </div>
        <div className="login-industrial-art">
          <div className="art-grid" />
          <div className="art-machine" role="img" aria-label="Nexgile">
            <img className="art-logo" src="/nexgile-logo.png" alt="Nexgile" />
          </div>
          <div className="art-copy"><span>Manufacturing Excellence</span><strong>One platform. Complete operational control.</strong></div>
        </div>
      </section>
      <section className="login-form-panel">
        <form className="login-card" onSubmit={async (event) => {
          event.preventDefault()
          setLoading(true)
          setError('')
          try {
            const response = await fetch(apiUrl('/api/login'), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ identifier, password }),
            })
            const data = await response.json()
            if (!response.ok) {
              setError(data.detail || 'Invalid login details.')
              return
            }
            sessionStorage.setItem('factoryiq.authenticated', 'true')
            sessionStorage.setItem('factoryiq.profile', JSON.stringify(data.profile))
            onLogin()
          } catch {
            setError('The Python login service is unavailable.')
          } finally {
            setLoading(false)
          }
        }}>
          <div className="login-heading"><span>Welcome back</span><h1>Sign in to FactoryIQ</h1><p>Enter your account credentials to continue.</p></div>
          <label><span>Email or username</span><input value={identifier} onChange={event => setIdentifier(event.target.value)} required autoComplete="username" placeholder="Enter your login name or email" /></label>
          <label><span>Password</span><input type="password" value={password} onChange={event => setPassword(event.target.value)} required autoComplete="current-password" placeholder="Enter your password" /></label>
          {error && <div className="login-error"><AlertTriangle size={15} />{error}</div>}
          <button className="login-submit" type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}<ChevronRight size={17} /></button>
          <p className="login-security"><ShieldCheck size={14} />Secure demo sign-in</p>
        </form>
      </section>
    </div>
  )
}

function PageHeader({ title, subtitle, action, onAction }) {
  return (
    <div className="page-header">
      <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
      {action && <button className="primary-button" onClick={onAction}><Plus size={17} />{action}</button>}
    </div>
  )
}

function MetricCard({ label, value, change, tone = 'blue', icon: Icon, to }) {
  const navigate = useNavigate()
  return (
    <button className={`metric-card ${tone}`} onClick={() => navigate(to)}>
      <div className="metric-top"><span>{label}</span><span className="metric-icon"><Icon size={18} /></span></div>
      <strong>{value}</strong>
      {change && <small>{change}</small>}
    </button>
  )
}

function Dashboard() {
  const navigate = useNavigate()
  const [projects] = useStoredList('projects', moduleConfig.projects.seed)
  const [quality] = useStoredList('quality', moduleConfig.quality.seed)
  const [production] = useStoredList('production', moduleConfig.production.seed)
  const projectStatus = [
    { name: 'Green', value: projects.filter(x => x.status === 'Green').length || 1, color: '#22a06b' },
    { name: 'Yellow', value: projects.filter(x => x.status === 'Yellow').length || 1, color: '#d9a514' },
    { name: 'Red', value: projects.filter(x => x.status === 'Red').length || 1, color: '#dc5a5a' },
  ]
  const productionData = [
    { name: 'Mon', output: 82, target: 90 }, { name: 'Tue', output: 88, target: 90 },
    { name: 'Wed', output: 91, target: 90 }, { name: 'Thu', output: 87, target: 92 },
    { name: 'Fri', output: 94, target: 92 }, { name: 'Sat', output: 89, target: 88 },
  ]
  const qualityData = [
    { name: 'Jul', fpv: 98.1 }, { name: 'Aug', fpv: 98.5 }, { name: 'Sep', fpv: 97.9 },
    { name: 'Oct', fpv: 98.8 }, { name: 'Nov', fpv: 99.1 }, { name: 'Dec', fpv: 99.3 },
  ]
  return (
    <>
      <PageHeader title="Executive Dashboard" subtitle="Monday, December 24 · All facilities" />
      <div className="metrics-grid">
        <MetricCard label="Total Projects" value={projects.length + 20} change="+3 this month" icon={BriefcaseBusiness} to="/projects" />
        <MetricCard label="Active Projects" value={projects.filter(x => x.stage !== 'Launch').length + 12} change="92% on track" tone="green" icon={Activity} to="/projects" />
        <MetricCard label="Completed" value="18" change="+4 vs last month" tone="purple" icon={CheckCircle2} to="/projects" />
        <MetricCard label="Delayed Projects" value={projects.filter(x => x.status === 'Red').length + 2} change="Needs attention" tone="red" icon={Clock3} to="/projects" />
        <MetricCard label="Production Output" value="94.2%" change="+2.4% vs target" tone="cyan" icon={Gauge} to="/production" />
        <MetricCard label="Quality Performance" value="99.3%" change="+0.6% FPY" tone="green" icon={ClipboardCheck} to="/quality" />
        <MetricCard label="Open NCR Issues" value={quality.filter(x => x.status === 'Open').length + 11} change="4 critical" tone="amber" icon={AlertTriangle} to="/quality" />
        <MetricCard label="Active Work Orders" value={production.filter(x => x.status === 'Running').length + 42} change="68% capacity" tone="blue" icon={Factory} to="/production" />
      </div>
      <div className="dashboard-grid">
        <section className="panel project-health">
          <div className="panel-heading"><div><h2>Project Health</h2><p>Portfolio distribution</p></div><button onClick={() => navigate('/projects')}>View all</button></div>
          <div className="chart-wrap pie-wrap">
            <ResponsiveContainer width="100%" height={210}>
              <PieChart>
                <Pie data={projectStatus} dataKey="value" nameKey="name" innerRadius={58} outerRadius={82} paddingAngle={3}>
                  {projectStatus.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-center"><strong>{projects.length + 20}</strong><span>Projects</span></div>
          </div>
          <div className="legend">{projectStatus.map(x => <span key={x.name}><i style={{ background: x.color }} />{x.name}<strong>{x.value}</strong></span>)}</div>
        </section>
        <section className="panel production-panel">
          <div className="panel-heading"><div><h2>Production Performance</h2><p>Output vs target (%)</p></div><div className="legend-inline"><span><i className="blue-dot" />Output</span><span><i className="gray-dot" />Target</span></div></div>
          <div className="chart-wrap"><ResponsiveContainer width="100%" height={250}>
            <BarChart data={productionData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f4" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} />
              <YAxis domain={[60, 100]} axisLine={false} tickLine={false} fontSize={12} />
              <Tooltip /><Bar dataKey="output" fill="#3b82c4" radius={[4, 4, 0, 0]} /><Bar dataKey="target" fill="#dfe6ee" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer></div>
        </section>
        <section className="panel quality-panel">
          <div className="panel-heading"><div><h2>Quality Trend</h2><p>First-pass yield</p></div><span className="trend-badge">+1.2%</span></div>
          <div className="chart-wrap"><ResponsiveContainer width="100%" height={250}>
            <LineChart data={qualityData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f4" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} />
              <YAxis domain={[96, 100]} axisLine={false} tickLine={false} fontSize={12} />
              <Tooltip /><Line type="monotone" dataKey="fpv" stroke="#22a06b" strokeWidth={3} dot={{ r: 4, fill: '#22a06b' }} />
            </LineChart>
          </ResponsiveContainer></div>
        </section>
        <section className="panel inventory-panel">
          <div className="panel-heading"><div><h2>Inventory Overview</h2><p>Critical stock positions</p></div><button onClick={() => navigate('/supply')}>Details</button></div>
          <div className="inventory-stats">
            <div><span className="stock-ring green-ring">72%</span><strong>Available</strong><small>$4.8M</small></div>
            <div><span className="stock-ring amber-ring">18%</span><strong>Allocated</strong><small>$1.2M</small></div>
            <div><span className="stock-ring red-ring">10%</span><strong>At Risk</strong><small>46 SKUs</small></div>
          </div>
        </section>
        <section className="panel activities-panel">
          <div className="panel-heading"><div><h2>Recent Activity</h2><p>Latest operational updates</p></div></div>
          <div className="activity-list">
            <ActivityRow icon={CheckCircle2} tone="green" title="Gate 4 approved" detail="AeroDrive Actuator · 18 min ago" />
            <ActivityRow icon={AlertTriangle} tone="amber" title="NCR containment added" detail="NCR-6081 · 42 min ago" />
            <ActivityRow icon={PackageCheck} tone="blue" title="Shipment received" detail="SHP-9194 · 1 hr ago" />
            <ActivityRow icon={MessageSquareText} tone="purple" title="Document revision uploaded" detail="DWG-44021 Rev C · 2 hrs ago" />
          </div>
        </section>
        <section className="panel milestones-panel">
          <div className="panel-heading"><div><h2>Upcoming Milestones</h2><p>Next 14 days</p></div><button onClick={() => navigate('/projects')}>Calendar</button></div>
          <div className="milestone-list">
            <Milestone date="28" month="DEC" title="Design freeze" project="EV Thermal Module" tone="amber" />
            <Milestone date="30" month="DEC" title="PPAP submission" project="Railway Control Unit" tone="red" />
            <Milestone date="04" month="JAN" title="Supplier readiness" project="AeroDrive Actuator" tone="green" />
            <Milestone date="08" month="JAN" title="Launch review" project="Surgical Pump" tone="blue" />
          </div>
        </section>
      </div>
    </>
  )
}

function ActivityRow({ icon: Icon, tone, title, detail }) {
  return <div className="activity-row"><span className={`activity-icon ${tone}`}><Icon size={16} /></span><div><strong>{title}</strong><small>{detail}</small></div></div>
}

function Milestone({ date, month, title, project, tone }) {
  return (
    <div className="milestone-row">
      <div className={`milestone-date ${tone}`}><strong>{date}</strong><span>{month}</span></div>
      <div><strong>{title}</strong><small>{project}</small></div>
      <ChevronRight size={16} />
    </div>
  )
}

function ModulePage({ moduleKey }) {
  const config = moduleConfig[moduleKey]
  const location = useLocation()
  const [items, setItems] = useStoredList(config.entity, config.seed)
  const [search, setSearch] = useState(() => new URLSearchParams(location.search).get('search') || '')
  const [filter, setFilter] = useState('All')
  const [sortKey, setSortKey] = useState(config.columns[0].key)
  const [sortAsc, setSortAsc] = useState(true)
  const [page, setPage] = useState(1)
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const pageSize = 5

  const filterOptions = useMemo(() => {
    const candidates = config.columns.filter(c => c.type === 'badge').map(c => c.key)
    if (!candidates.length) return ['All']
    return ['All', ...new Set(items.map(x => x[candidates[0]]).filter(Boolean))]
  }, [config, items])

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    const badgeKey = config.columns.find(c => c.type === 'badge')?.key
    return items
      .filter(item => (!q || Object.values(item).some(value => String(value ?? '').toLowerCase().includes(q))))
      .filter(item => filter === 'All' || (badgeKey && item[badgeKey] === filter))
      .sort((a, b) => {
        const av = String(a[sortKey] ?? '')
        const bv = String(b[sortKey] ?? '')
        return sortAsc ? av.localeCompare(bv) : bv.localeCompare(av)
      })
  }, [items, search, filter, sortKey, sortAsc, config])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const visible = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  function saveRecord(record) {
    if (record.id) setItems(prev => prev.map(x => x.id === record.id ? record : x))
    else setItems(prev => [{ ...record, id: Date.now() }, ...prev])
    setModal(null)
  }

  function exportCsv() {
    const headings = config.columns.map(c => c.label)
    const rows = filtered.map(item => config.columns.map(c => `"${String(item[c.key] ?? '').replaceAll('"', '""')}"`).join(','))
    const csv = [headings.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `factoryiq-${moduleKey}.csv`
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  function toggleSort(key) {
    if (sortKey === key) setSortAsc(!sortAsc)
    else { setSortKey(key); setSortAsc(true) }
  }

  return (
    <>
      <PageHeader title={config.title} subtitle={config.subtitle} action={config.addLabel} onAction={() => setModal({})} />
      {moduleKey === 'projects' && <GanttPanel items={items} />}
      {moduleKey === 'production' && <ProductionSummary />}
      {moduleKey === 'quality' && <QualitySummary />}
      {moduleKey === 'supply' && <SupplySummary />}
      {moduleKey === 'documents' && <DocumentSummary />}
      {moduleKey === 'service' && <ServiceSummary />}
      <section className="table-panel">
        <div className="table-toolbar">
          <div className="table-search"><Search size={16} /><input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} placeholder={`Search ${config.title.toLowerCase()}...`} /></div>
          <div className="toolbar-actions">
            <label className="select-filter"><Filter size={15} /><select value={filter} onChange={e => { setFilter(e.target.value); setPage(1) }}>
              {filterOptions.map(option => <option key={option}>{option}</option>)}
            </select></label>
            <button className="secondary-button" onClick={exportCsv}><Download size={16} />Export CSV</button>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead><tr>{config.columns.map(column => (
              <th key={column.key}><button onClick={() => toggleSort(column.key)}>{column.label}<ChevronDown size={13} className={sortKey === column.key ? 'sort-active' : ''} /></button></th>
            ))}<th className="actions-column">Actions</th></tr></thead>
            <tbody>
              {visible.map(item => (
                <tr key={item.id}>
                  {config.columns.map(column => (
                    <td key={column.key}>{column.type === 'badge'
                      ? <span className={`status-badge ${String(item[column.key] ?? '').toLowerCase().replaceAll(' ', '-')}`}>{item[column.key] || '—'}</span>
                      : <span className={column.key === 'name' ? 'table-primary' : ''}>{item[column.key] ?? '—'}</span>}</td>
                  ))}
                  <td><div className="row-actions">
                    <button title="Edit" onClick={() => setModal(item)}><Edit3 size={15} /></button>
                    <button title="Delete" className="delete" onClick={() => setDeleteTarget(item)}><Trash2 size={15} /></button>
                  </div></td>
                </tr>
              ))}
              {!visible.length && <tr><td colSpan={config.columns.length + 1} className="empty-state">No records match this search or filter.</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <span>{filtered.length ? `${(safePage - 1) * pageSize + 1}-${Math.min(safePage * pageSize, filtered.length)} of ${filtered.length}` : '0 records'}</span>
          <div><button disabled={safePage === 1} onClick={() => setPage(safePage - 1)}><ChevronLeft size={16} /></button><strong>{safePage}</strong><button disabled={safePage >= pageCount} onClick={() => setPage(safePage + 1)}><ChevronRight size={16} /></button></div>
        </div>
      </section>
      {modal && <RecordModal config={config} record={modal} onSave={saveRecord} onClose={() => setModal(null)} />}
      {deleteTarget && <ConfirmDialog title={`Delete ${deleteTarget.name}?`} message="This record will be permanently removed from the local workspace." onCancel={() => setDeleteTarget(null)} onConfirm={() => { setItems(prev => prev.filter(x => x.id !== deleteTarget.id)); setDeleteTarget(null); setPage(current => Math.max(1, current)) }} />}
    </>
  )
}

function RecordModal({ config, record, onSave, onClose }) {
  const [form, setForm] = useState(record)
  const [submitted, setSubmitted] = useState(false)
  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onClose])
  return (
    <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={(e) => {
        e.preventDefault()
        setSubmitted(true)
        const missing = config.fields.filter(field => field.required && !String(form[field.key] ?? '').trim())
        if (missing.length) return
        onSave(form)
      }}>
        <div className="modal-heading"><div><h2>{record.id ? 'Edit Record' : config.addLabel}</h2><p>{config.title}</p></div><button type="button" onClick={onClose}><X size={19} /></button></div>
        <div className="form-grid">
          {config.fields.map(field => (
            <label key={field.key} className={field.type === 'textarea' ? 'full-field' : ''}>
              <span>{field.label}{field.required && ' *'}</span>
              {field.type === 'select' ? (
                <select value={form[field.key] ?? ''} onChange={e => setForm({ ...form, [field.key]: e.target.value })} required={field.required}>
                  <option value="">Select...</option>{field.options.map(option => <option key={option}>{option}</option>)}
                </select>
              ) : (
                <input type={field.type || 'text'} value={form[field.key] ?? ''} onChange={e => setForm({ ...form, [field.key]: e.target.value })} required={field.required} />
              )}
              {submitted && field.required && !String(form[field.key] ?? '').trim() && <small className="field-error">This field is required</small>}
            </label>
          ))}
        </div>
        <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">Save</button></div>
      </form>
    </div>
  )
}

function ConfirmDialog({ title, message, onCancel, onConfirm }) {
  useEffect(() => {
    function handleEscape(event) {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [onCancel])
  return (
    <div className="modal-backdrop">
      <div className="confirm-modal">
        <div className="confirm-icon"><Trash2 size={20} /></div><h2>{title}</h2><p>{message}</p>
        <div className="modal-actions"><button className="secondary-button" onClick={onCancel}>Cancel</button><button className="danger-button" onClick={onConfirm}>Delete</button></div>
      </div>
    </div>
  )
}

function GanttPanel({ items }) {
  const stages = ['Concept', 'Design', 'Prototype', 'Validation', 'Launch']
  const [todayMode, setTodayMode] = useState(false)
  return (
    <section className={`gantt-panel ${todayMode ? 'today-mode' : ''}`}>
      <div className="panel-heading"><div><h2>Milestone Timeline</h2><p>{todayMode ? 'Current milestone window highlighted' : 'Planned project stage progression'}</p></div><button onClick={() => setTodayMode(!todayMode)}>{todayMode ? 'Show Full Timeline' : 'Today'}</button></div>
      <div className="gantt-grid">
        <div className="gantt-labels"><span>Project</span>{items.slice(0, 4).map(x => <strong key={x.id}>{x.code}</strong>)}</div>
        <div className="gantt-content">
          <div className="gantt-header">{['Jan','Feb','Mar','Apr','May','Jun'].map(month => <span key={month}>{month}</span>)}</div>
          {items.slice(0, 4).map((item, i) => {
            const stageIndex = stages.indexOf(item.stage)
            return <div className="gantt-row" key={item.id}><span className={`gantt-bar ${item.status.toLowerCase()}`} style={{ left: `${i * 8 + 4}%`, width: `${38 + stageIndex * 5}%` }}><b>{item.name}</b></span></div>
          })}
        </div>
      </div>
    </section>
  )
}

function ProductionSummary() {
  const cards = [['Line 1', '92.4%', 'Run'], ['Line 2', '87.1%', 'Run'], ['Line 3', '61.8%', 'Changeover'], ['Line 4', '95.2%', 'Run']]
  return <div className="summary-strip">{cards.map(([name, value, status]) => <div key={name}><span>{name}</span><strong>{value}</strong><small className={status === 'Run' ? 'ok' : 'warn'}>{status}</small></div>)}</div>
}

function QualitySummary() {
  const cards = [['FPY', '99.3%', '+0.6%'], ['Cp/Cpk', '1.67', 'Capable'], ['Open NCR', '12', '4 critical'], ['Certifications', '28', '3 renewals']]
  return <div className="summary-strip">{cards.map(([name, value, status]) => <div key={name}><span>{name}</span><strong>{value}</strong><small>{status}</small></div>)}</div>
}

function SupplySummary() {
  const cards = [['Suppliers', '148', '94% OTIF'], ['Open POs', '63', '$3.1M'], ['At-risk SKUs', '46', 'Review now'], ['In-transit', '18', '4 customs']]
  return <div className="summary-strip">{cards.map(([name, value, status]) => <div key={name}><span>{name}</span><strong>{value}</strong><small>{status}</small></div>)}</div>
}

function DocumentSummary() {
  const cards = [['Controlled Docs', '1,284', '32 drafts'], ['Pending Approval', '18', 'Needs review'], ['Open ECO', '7', '3 urgent'], ['Threads', '42', '8 unread']]
  return <div className="summary-strip">{cards.map(([name, value, status]) => <div key={name}><span>{name}</span><strong>{value}</strong><small>{status}</small></div>)}</div>
}

function ServiceSummary() {
  const cards = [['Open RMA', '24', '6 aged'], ['In Repair', '31', 'Avg 4.2d'], ['Warranty Claims', '9', '$82K'], ['Spare Availability', '96%', 'Top 5 listed']]
  return <div className="summary-strip">{cards.map(([name, value, status]) => <div key={name}><span>{name}</span><strong>{value}</strong><small>{status}</small></div>)}</div>
}

function AnalyticsPage() {
  const [range, setRange] = useState('Last 12 months')
  const [customer, setCustomer] = useState('All customer accounts')
  const navigate = useNavigate()
  const delivery = [
    { name: 'Jan', actual: 88, risk: 12 }, { name: 'Feb', actual: 91, risk: 9 }, { name: 'Mar', actual: 89, risk: 11 },
    { name: 'Apr', actual: 94, risk: 6 }, { name: 'May', actual: 92, risk: 8 }, { name: 'Jun', actual: 96, risk: 4 },
  ]
  const displayedDelivery = delivery
    .slice(range === 'Last 30 days' ? -2 : range === 'Last 90 days' ? -4 : 0)
    .map(point => ({
      ...point,
      actual: customer === 'All customer accounts' ? point.actual : Math.max(82, point.actual - (customer === 'Volt Motors' ? 3 : customer === 'Metro Rail' ? 5 : 1)),
    }))
  function download(format) {
    if (format === 'pdf') {
      const pdf = new jsPDF()
      pdf.setFontSize(16)
      pdf.text('Nexgile FactoryIQ Analytics Report', 14, 20)
      pdf.setFontSize(11)
      pdf.text(`Period: ${range}`, 14, 32)
      pdf.text(`Customer: ${customer}`, 14, 40)
      pdf.text('On-time delivery: 96%', 14, 52)
      pdf.text('Quality FPY: 99.3%', 14, 60)
      pdf.text('Capacity utilization: 88%', 14, 68)
      pdf.save('factoryiq-analytics.pdf')
      return
    }
    const content = `Metric,Value,Period,Customer\nOn-time delivery,96%,${range},${customer}\nQuality FPY,99.3%,${range},${customer}\nCapacity utilization,88%,${range},${customer}`
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `factoryiq-analytics.${format === 'pdf' ? 'pdf' : 'csv'}`
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }
  return (
    <>
      <PageHeader title="Analytics & Reports" subtitle="Executive and predictive manufacturing intelligence" />
      <div className="report-toolbar">
        <label>Date range<select value={range} onChange={e => setRange(e.target.value)}><option>Last 30 days</option><option>Last 90 days</option><option>Last 12 months</option></select></label>
        <label>Customer<select value={customer} onChange={e => setCustomer(e.target.value)}><option>All customer accounts</option><option>AeroDynamics</option><option>Volt Motors</option><option>Metro Rail</option></select></label>
        <div><button className="secondary-button" onClick={() => download('csv')}><Download size={16} />Excel / CSV</button><button className="primary-button" onClick={() => download('pdf')}><Download size={16} />Export PDF</button></div>
      </div>
      <div className="metrics-grid analytics-metrics">
        <MetricCard label="On-Time Delivery" value="96.2%" change="+3.1%" tone="green" icon={CheckCircle2} to="/analytics" />
        <MetricCard label="Capacity Utilization" value="88.4%" change="+1.8%" tone="blue" icon={Gauge} to="/analytics" />
        <MetricCard label="Quality Risk" value="Low" change="12 open indicators" tone="green" icon={ShieldCheck} to="/analytics" />
        <MetricCard label="Delivery Risk" value="Medium" change="3 projects exposed" tone="amber" icon={AlertTriangle} to="/analytics" />
      </div>
      <div className="analytics-grid">
        <section className="panel"><div className="panel-heading"><div><h2>On-Time Delivery Trend</h2><p>Actual delivery performance</p></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height={280}>
          <BarChart data={displayedDelivery}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0f4" /><XAxis dataKey="name" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="actual" fill="#3b82c4" radius={[4,4,0,0]} /></BarChart>
        </ResponsiveContainer></div></section>
        <section className="panel"><div className="panel-heading"><div><h2>Predictive Risk Alerts</h2><p>AI-assisted risk indicators (demo)</p></div></div>
          <div className="risk-list">
            <div><span className="risk-dot red" /><div><strong>Railway Control Unit</strong><small>Potential 8-day delivery slip</small></div><button onClick={() => navigate('/projects')}>Review</button></div>
            <div><span className="risk-dot amber" /><div><strong>Aluminum 6061-T6</strong><small>Supplier disruption risk</small></div><button onClick={() => navigate('/supply')}>Review</button></div>
            <div><span className="risk-dot green" /><div><strong>AeroDrive Actuator</strong><small>Quality indicators stable</small></div><button onClick={() => navigate('/quality')}>Review</button></div>
          </div>
        </section>
      </div>
    </>
  )
}

function IntegrationsPage() {
  const [items, setItems] = useStoredList('integrations', [
    { id: 1, name: 'Enterprise ERP', type: 'ERP', status: 'Connected', last: 'Today, 10:42 AM', detail: 'SAP S/4HANA · Customer / PO data', mode: 'Demo' },
    { id: 2, name: 'Shop Floor MES', type: 'MES / Shop Floor', status: 'Connected', last: 'Today, 10:39 AM', detail: 'Siemens Opcenter · Work orders / output', mode: 'Demo' },
    { id: 3, name: 'Engineering PLM', type: 'PLM / Engineering', status: 'Attention', last: 'Today, 09:18 AM', detail: 'Teamcenter · BOM / ECO / drawings', mode: 'Demo' },
    { id: 4, name: 'Quality & Lab QMS', type: 'QMS / Lab Systems', status: 'Connected', last: 'Today, 10:35 AM', detail: 'ETQ Reliance · NCR / test results', mode: 'Demo' },
    { id: 5, name: 'Warehouse & Logistics', type: 'WMS / Logistics', status: 'Disconnected', last: 'Yesterday, 06:22 PM', detail: 'Oracle WMS · Inventory / shipment', mode: 'Demo' },
  ])
  const [toast, setToast] = useState('')
  function sync(item) {
    setItems(prev => prev.map(x => x.id === item.id ? { ...x, status: 'Connected', last: 'Just now' } : x))
    setToast(`${item.name} synchronization completed (simulated).`)
    setTimeout(() => setToast(''), 3000)
  }
  return (
    <>
      <PageHeader title="Integrations" subtitle="System connections and synchronization status" />
      <div className="demo-banner"><Zap size={18} /><div><strong>Demonstration environment</strong><p>All integrations use realistic sample data. No live external systems are connected.</p></div></div>
      <div className="integration-grid">
        {items.map(item => (
          <section className="integration-card" key={item.id}>
            <div className="integration-heading"><div className="integration-icon"><Building2 size={20} /></div><span className={`status-badge ${item.status.toLowerCase()}`}>{item.status}</span></div>
            <h2>{item.name}</h2><p className="integration-type">{item.type}</p>
            <div className="integration-detail"><span>Data source</span><strong>{item.detail}</strong></div>
            <div className="integration-detail"><span>Last synchronization</span><strong>{item.last}</strong></div>
            <div className="integration-actions"><span className="demo-chip">{item.mode} connection</span><button className="secondary-button" onClick={() => sync(item)}>Sync now</button></div>
          </section>
        ))}
      </div>
      {toast && <div className="toast"><CheckCircle2 size={17} />{toast}</div>}
    </>
  )
}

function SettingsPage({ onRoleChange }) {
  const [role, setRole] = useState(() => localStorage.getItem('factoryiq.role') || 'Customer - Supply Chain')
  const [saved, setSaved] = useState(false)
  const [activeSection, setActiveSection] = useState('Role & Permissions')
  const [notifications, setNotifications] = useState(() => localStorage.getItem('factoryiq.notifications') !== 'false')
  const [retention, setRetention] = useState(() => localStorage.getItem('factoryiq.retention') || '7 years')
  const roles = [
    'Customer - Engineering', 'Customer - Supply Chain', 'Customer - Quality', 'Customer - Program Management',
    'Customer Success / Account', 'Production Planning', 'Manufacturing Operations', 'Quality Engineering',
    'Logistics / Supply Chain', 'Service / Repair',
  ]
  function save() {
    localStorage.setItem('factoryiq.role', role)
    localStorage.setItem('factoryiq.notifications', String(notifications))
    localStorage.setItem('factoryiq.retention', retention)
    onRoleChange?.(role)
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }
  return (
    <>
      <PageHeader title="Settings" subtitle="Workspace preferences, role access and permissions" />
      <div className="settings-layout">
        <section className="settings-nav">
          <button className={activeSection === 'Role & Permissions' ? 'active' : ''} onClick={() => setActiveSection('Role & Permissions')}><Users size={17} />Role & Permissions</button>
          <button className={activeSection === 'Notifications' ? 'active' : ''} onClick={() => setActiveSection('Notifications')}><Bell size={17} />Notifications</button>
          <button className={activeSection === 'Organizations' ? 'active' : ''} onClick={() => setActiveSection('Organizations')}><Building2 size={17} />Organizations</button>
          <button className={activeSection === 'Data Retention' ? 'active' : ''} onClick={() => setActiveSection('Data Retention')}><Archive size={17} />Data Retention</button>
        </section>
        <section className="panel settings-panel">
          {activeSection === 'Role & Permissions' && <>
            <div className="panel-heading"><div><h2>Demo Role-Based Access</h2><p>Select a role to preview permitted workspace areas</p></div></div>
            <label className="settings-field"><span>Active role</span><select value={role} onChange={e => setRole(e.target.value)}>{roles.map(x => <option key={x}>{x}</option>)}</select></label>
            <div className="permission-list">
              {[
                ['Program and project records', true], ['Production and work orders', role.includes('Operations') || role.includes('Planning') || role.includes('Manufacturing')],
                ['Quality and compliance', role.includes('Quality') || role.includes('Compliance')], ['Supply chain records', role.includes('Supply') || role.includes('Logistics')],
                ['After-sales service', role.includes('Service') || role.includes('Account')], ['Documents and collaboration', true],
              ].map(([label, allowed]) => <div key={label}><span>{label}</span><strong className={allowed ? 'allowed' : 'restricted'}>{allowed ? 'Allowed' : 'Restricted'}</strong></div>)}
            </div>
          </>}
          {activeSection === 'Notifications' && <>
            <div className="panel-heading"><div><h2>Notification Preferences</h2><p>Control operational alerts for this workspace</p></div></div>
            <label className="settings-field"><span>Operational notifications</span><select value={notifications ? 'Enabled' : 'Disabled'} onChange={e => setNotifications(e.target.value === 'Enabled')}><option>Enabled</option><option>Disabled</option></select></label>
          </>}
          {activeSection === 'Organizations' && <>
            <div className="panel-heading"><div><h2>Organizations</h2><p>Current account and facility access</p></div></div>
            <div className="permission-list"><div><span>Nexgile Technologies</span><strong className="allowed">Primary</strong></div><div><span>Detroit Facility</span><strong className="allowed">Access</strong></div><div><span>Pune Facility</span><strong className="allowed">Access</strong></div></div>
          </>}
          {activeSection === 'Data Retention' && <>
            <div className="panel-heading"><div><h2>Data Retention</h2><p>Define the demonstration workspace retention period</p></div></div>
            <label className="settings-field"><span>Retention period</span><select value={retention} onChange={e => setRetention(e.target.value)}><option>1 year</option><option>3 years</option><option>7 years</option><option>Indefinite</option></select></label>
          </>}
          <div className="settings-actions"><button className="primary-button" onClick={save}>Save role settings</button>{saved && <span className="saved-message"><CheckCircle2 size={16} />Settings saved</span>}</div>
        </section>
      </div>
    </>
  )
}

function NotFound() {
  const navigate = useNavigate()
  return (
    <div className="not-found"><img className="brand-mark brand-logo" src="/nexgile-logo.png" alt="Nexgile" /><h1>Page not found</h1><p>The requested FactoryIQ workspace could not be located.</p><button className="primary-button" onClick={() => navigate('/')}>Back to dashboard</button></div>
  )
}

function AccessDenied() {
  const navigate = useNavigate()
  return (
    <div className="not-found"><ShieldCheck size={42} /><h1>Access restricted</h1><p>Your assigned role does not permit access to this workspace.</p><button className="primary-button" onClick={() => navigate('/')}>Back to dashboard</button></div>
  )
}

export default App
