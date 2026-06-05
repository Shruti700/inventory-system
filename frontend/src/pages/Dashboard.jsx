import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, Users, ShoppingCart, AlertTriangle, TrendingUp } from 'lucide-react'
import { getDashboard } from '../utils/api'

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    getDashboard()
      .then(setData)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <div className="page-header">
        <div className="page-header-inner">
          <div>
            <h2 className="page-title">Dashboard</h2>
            <p className="page-subtitle">System overview</p>
          </div>
        </div>
      </div>

      <div className="page-body">
        {loading && (
          <div className="loading-spinner">
            <div className="spinner" /> Loading dashboard...
          </div>
        )}

        {error && (
          <div className="alert alert-danger">
            <AlertTriangle /> {error}
          </div>
        )}

        {data && (
          <>
            <div className="stats-grid">
              <div className="stat-card accent">
                <div className="stat-label">Total Products</div>
                <div className="stat-value accent">{data.total_products}</div>
              </div>
              <div className="stat-card success">
                <div className="stat-label">Total Customers</div>
                <div className="stat-value success">{data.total_customers}</div>
              </div>
              <div className="stat-card info">
                <div className="stat-label">Total Orders</div>
                <div className="stat-value info">{data.total_orders}</div>
              </div>
              <div className="stat-card warning">
                <div className="stat-label">Low Stock Items</div>
                <div className="stat-value warning">{data.low_stock_products.length}</div>
              </div>
            </div>

            <div className="page-grid page-grid-2">
              {/* Recent Orders */}
              <div className="card">
                <div className="card-header">
                  <span className="card-title">Recent Orders</span>
                  <Link to="/orders" className="btn btn-ghost btn-sm">View All</Link>
                </div>
                {data.recent_orders.length === 0 ? (
                  <div className="empty-state" style={{ padding: '32px' }}>
                    <ShoppingCart size={28} />
                    <p>No orders yet</p>
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Order</th>
                          <th>Customer</th>
                          <th>Total</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.recent_orders.map(order => (
                          <tr key={order.id}>
                            <td>
                              <Link to={`/orders/${order.id}`} style={{ color: 'var(--accent)', textDecoration: 'none', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                                #{order.id}
                              </Link>
                            </td>
                            <td className="truncate" style={{ maxWidth: 130 }}>
                              {order.customer?.full_name || '—'}
                            </td>
                            <td className="text-mono" style={{ fontSize: '0.8rem' }}>
                              ${order.total_amount.toFixed(2)}
                            </td>
                            <td>
                              <span className={`badge badge-${order.status === 'pending' ? 'warning' : 'success'}`}>
                                {order.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Low Stock */}
              <div className="card">
                <div className="card-header">
                  <span className="card-title">Low Stock Alert</span>
                  <Link to="/products" className="btn btn-ghost btn-sm">Manage</Link>
                </div>
                {data.low_stock_products.length === 0 ? (
                  <div className="empty-state" style={{ padding: '32px' }}>
                    <Package size={28} />
                    <p>All products well stocked</p>
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>SKU</th>
                          <th>Qty</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.low_stock_products.map(p => (
                          <tr key={p.id}>
                            <td className="truncate" style={{ maxWidth: 140 }}>{p.name}</td>
                            <td><span className="sku">{p.sku}</span></td>
                            <td>
                              <span className={`badge ${p.quantity === 0 ? 'badge-danger' : 'badge-warning'}`}>
                                {p.quantity}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
