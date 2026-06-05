import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Package, Users, ShoppingCart, X } from 'lucide-react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/products', icon: Package, label: 'Products' },
  { to: '/customers', icon: Users, label: 'Customers' },
  { to: '/orders', icon: ShoppingCart, label: 'Orders' },
]

export default function Sidebar({ open, onClose }) {
  return (
    <aside className={`sidebar${open ? ' open' : ''}`}>
      <div className="sidebar-logo">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h1>Inventory<span>OS</span></h1>
          <button
            className="mobile-menu-btn"
            onClick={onClose}
            style={{ display: 'flex' }}
          >
            <X size={16} />
          </button>
        </div>
        <p>Management System</p>
      </div>
      <nav className="sidebar-nav">
        <div className="nav-section-label">Main</div>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            onClick={onClose}
          >
            <Icon /> {label}
          </NavLink>
        ))}
      </nav>
      <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
        <div className="text-mono text-dim" style={{ fontSize: '0.6rem' }}>
          v1.0.0 — Inventory OS
        </div>
      </div>
    </aside>
  )
}
