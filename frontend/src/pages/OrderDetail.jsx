import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Package, User, Calendar, Hash, AlertTriangle, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { getOrder, deleteOrder } from '../utils/api'

export default function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    getOrder(id).then(setOrder).catch(e => setError(e.message)).finally(() => setLoading(false))
  }, [id])

  const handleDelete = async () => {
    if (!window.confirm('Cancel this order? Stock will be restored.')) return
    setDeleting(true)
    try {
      await deleteOrder(id)
      toast.success('Order cancelled')
      navigate('/orders')
    } catch (e) {
      toast.error(e.message)
      setDeleting(false)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-inner">
          <div className="flex items-center gap-3">
            <Link to="/orders" className="btn btn-ghost btn-sm"><ArrowLeft />Back</Link>
            <div>
              <h2 className="page-title">
                Order <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>#{id}</span>
              </h2>
              {order && <p className="page-subtitle">{new Date(order.created_at).toLocaleString()}</p>}
            </div>
          </div>
          {order && (
            <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
              <Trash2 /> {deleting ? 'Cancelling...' : 'Cancel Order'}
            </button>
          )}
        </div>
      </div>

      <div className="page-body">
        {loading && <div className="loading-spinner"><div className="spinner" />Loading order...</div>}
        {error && <div className="alert alert-danger"><AlertTriangle />{error}</div>}

        {order && (
          <div className="page-grid page-grid-2">
            {/* Left column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Customer info */}
              <div className="card">
                <div className="card-header">
                  <span className="card-title">Customer</span>
                </div>
                <div className="card-body">
                  <div className="flex items-center gap-3" style={{ marginBottom: 12 }}>
                    <div style={{
                      width: 40, height: 40,
                      background: 'var(--accent-dim)',
                      border: '1px solid var(--accent)',
                      borderRadius: '50%',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      <User size={18} style={{ color: 'var(--accent)' }} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9375rem' }}>{order.customer?.full_name}</div>
                      <div className="text-dim text-mono" style={{ fontSize: '0.72rem' }}>{order.customer?.email}</div>
                    </div>
                  </div>
                  {order.customer?.phone && (
                    <div className="text-muted text-mono" style={{ fontSize: '0.8rem' }}>
                      📞 {order.customer.phone}
                    </div>
                  )}
                </div>
              </div>

              {/* Order Meta */}
              <div className="card">
                <div className="card-header">
                  <span className="card-title">Order Info</span>
                </div>
                <div className="card-body">
                  <div style={{ display: 'grid', gap: 12 }}>
                    {[
                      { label: 'Order ID', value: `#${order.id}`, mono: true },
                      { label: 'Status', value: <span className={`badge ${order.status === 'pending' ? 'badge-warning' : 'badge-success'}`}>{order.status}</span> },
                      { label: 'Created', value: new Date(order.created_at).toLocaleString(), mono: true },
                      { label: 'Total Items', value: order.items.length },
                    ].map(({ label, value, mono }) => (
                      <div key={label} className="flex justify-between items-center">
                        <span className="text-mono text-dim" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{label}</span>
                        <span className={mono ? 'text-mono' : ''} style={{ fontSize: '0.875rem' }}>{value}</span>
                      </div>
                    ))}
                    {order.notes && (
                      <div>
                        <span className="text-mono text-dim" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Notes</span>
                        <p className="text-muted" style={{ fontSize: '0.875rem', marginTop: 6 }}>{order.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Right column - Order Items */}
            <div>
              <div className="card">
                <div className="card-header">
                  <span className="card-title">Order Items</span>
                  <span className="text-mono text-dim" style={{ fontSize: '0.7rem' }}>{order.items.length} item{order.items.length !== 1 ? 's' : ''}</span>
                </div>
                <div>
                  {order.items.map((item, idx) => (
                    <div key={item.id} style={{
                      padding: '16px 24px',
                      borderBottom: idx < order.items.length - 1 ? '1px solid var(--border)' : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12
                    }}>
                      <div className="flex items-center gap-3">
                        <div style={{
                          width: 36, height: 36,
                          background: 'var(--surface)',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flex: 'none'
                        }}>
                          <Package size={16} style={{ color: 'var(--text-3)' }} />
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{item.product?.name || `Product #${item.product_id}`}</div>
                          <div className="flex gap-2 items-center" style={{ marginTop: 2 }}>
                            {item.product?.sku && <span className="sku">{item.product.sku}</span>}
                            <span className="text-dim text-mono" style={{ fontSize: '0.7rem' }}>× {item.quantity}</span>
                          </div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div className="text-mono" style={{ fontWeight: 700 }}>${(item.unit_price * item.quantity).toFixed(2)}</div>
                        <div className="text-dim text-mono" style={{ fontSize: '0.7rem' }}>${item.unit_price.toFixed(2)} ea</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{
                  padding: '16px 24px',
                  borderTop: '1px solid var(--border)',
                  background: 'var(--bg-3)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <span className="text-mono text-muted" style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Total</span>
                  <span style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
                    ${order.total_amount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
