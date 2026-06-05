import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useState } from 'react'
import { Menu } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Customers from './pages/Customers'
import Orders from './pages/Orders'
import OrderDetail from './pages/OrderDetail'

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        {sidebarOpen && (
          <div
            style={{
              position: 'fixed', inset: 0,
              background: 'rgba(0,0,0,0.5)',
              zIndex: 99,
              display: 'none'
            }}
            onClick={() => setSidebarOpen(false)}
          />
        )}
        <main className="main-content">
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 16px',
            borderBottom: '1px solid var(--border)',
            background: 'var(--bg-2)',
            position: 'sticky',
            top: 0,
            zIndex: 51,
          }}
            className="mobile-topbar"
          >
            <button
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              style={{ display: 'flex' }}
            >
              <Menu size={16} />
            </button>
            <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>
              Inventory<span style={{ color: 'var(--accent)' }}>OS</span>
            </span>
          </div>

          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/orders/:id" element={<OrderDetail />} />
          </Routes>
        </main>
      </div>

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--bg-2)',
            color: 'var(--text)',
            border: '1px solid var(--border-2)',
            fontFamily: 'var(--font-display)',
            fontSize: '0.875rem',
            borderRadius: 'var(--radius)',
          },
          success: {
            iconTheme: { primary: 'var(--success)', secondary: 'var(--bg-2)' }
          },
          error: {
            iconTheme: { primary: 'var(--danger)', secondary: 'var(--bg-2)' }
          }
        }}
      />
    </BrowserRouter>
  )
}
