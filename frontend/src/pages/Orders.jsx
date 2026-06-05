import { useEffect, useState } from 'react'
import { Plus, Trash2, AlertTriangle, ShoppingCart, Eye, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { getOrders, createOrder, deleteOrder, getCustomers, getProducts } from '../utils/api'

function CreateOrderModal({ onClose, onSaved }) {
  const [customers, setCustomers] = useState([])
  const [products, setProducts] = useState([])
  const [customerId, setCustomerId] = useState('')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState([{ product_id: '', quantity: 1 }])
  const [loading, setLoading] = useState(false)
  const [loadingData, setLoadingData] = useState(true)
  const [err, setErr] = useState(null)

  useEffect(() => {
    Promise.all([getCustomers(), getProducts()])
      .then(([c, p]) => { setCustomers(c); setProducts(p) })
      .catch(e => setErr(e.message))
      .finally(() => setLoadingData(false))
  }, [])

  const addItem = () => setItems(i => [...i, { product_id: '', quantity: 1 }])
  const removeItem = idx => setItems(i => i.filter((_, j) => j !== idx))
  const updateItem = (idx, key, val) =>
    setItems(i => i.map((item, j) => j === idx ? { ...item, [key]: val } : item))

  const getTotal = () => {
    return items.reduce((sum, item) => {
      const p = products.find(p => p.id === parseInt(item.product_id))
      return sum + (p ? p.price * parseInt(item.quantity || 0) : 0)
    }, 0)
  }

  const submit = async () => {
    if (!customerId) { setErr('Please select a customer.'); return }
    const validItems = items.filter(i => i.product_id && i.quantity > 0)
    if (validItems.length === 0) { setErr('Add at least one product.'); return }

    setLoading(true)
    setErr(null)
    try {
      await createOrder({
        customer_id: parseInt(customerId),
        items: validItems.map(i => ({ product_id: parseInt(i.product_id), quantity: parseInt(i.quantity) })),
        notes: notes || null
      })
      toast.success('Order created!')
      onSaved()
    } catch (e) {
      setErr(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <span className="modal-title">Create Order</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {err && <div className="alert alert-danger"><AlertTriangle />{err}</div>}

          {loadingData ? (
            <div className="loading-spinner"><div className="spinner" />Loading...</div>
          ) : (
            <>
              <div className="form-grid form-grid-2">
                <div className="form-group">
                  <label>Customer *</label>
                  <select value={customerId} onChange={e => setCustomerId(e.target.value)}>
                    <option value="">Select customer...</option>
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>{c.full_name} — {c.email}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional notes..." />
                </div>
              </div>

              <hr className="divider" />

              <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label style={{ textTransform: 'none', fontSize: '0.875rem', color: 'var(--text)' }}>Order Items</label>
                <button className="btn btn-ghost btn-sm" onClick={addItem}>
                  <Plus /> Add Item
                </button>
              </div>

              {items.map((item, idx) => {
                const prod = products.find(p => p.id === parseInt(item.product_id))
                return (
                  <div key={idx} className="order-item-row">
                    <div className="form-group" style={{ gap: 0 }}>
                      <select value={item.product_id} onChange={e => updateItem(idx, 'product_id', e.target.value)}>
                        <option value="">Select product...</option>
                        {products.map(p => (
                          <option key={p.id} value={p.id} disabled={p.quantity === 0}>
                            {p.name} ({p.sku}) — ${p.price.toFixed(2)} | Stock: {p.quantity}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 120 }}>
                      <div className="form-group" style={{ gap: 0, flex: 1 }}>
                        <input
                          type="number"
                          min="1"
                          max={prod?.quantity || 9999}
                          value={item.quantity}
                          onChange={e => updateItem(idx, 'quantity', e.target.value)}
                          placeholder="Qty"
                        />
                      </div>
                      {prod && (
                        <span className="text-mono text-muted" style={{ fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                          ${(prod.price * parseInt(item.quantity || 0)).toFixed(2)}
                        </span>
                      )}
                    </div>
                    {items.length > 1 && (
                      <button className="btn btn-ghost btn-sm" onClick={() => removeItem(idx)} style={{ color: 'var(--danger)' }}>
                        <X />
                      </button>
                    )}
                  </div>
                )
              })}

              <div style={{ textAlign: 'right', marginTop: 12, padding: '12px 16px', background: 'var(--bg-3)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
                <span className="text-dim text-mono" style={{ fontSize: '0.75rem' }}>TOTAL </span>
                <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
                  ${getTotal().toFixed(2)}
                </span>
              </div>
            </>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={loading || loadingData}>
            {loading ? 'Creating...' : 'Place Order'}
          </button>
        </div>
      </div>
    </div>
  )
}

function DeleteConfirm({ order, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false)
  const confirm = async () => {
    setLoading(true)
    try {
      await deleteOrder(order.id)
      toast.success('Order cancelled')
      onDeleted()
    } catch (e) {
      toast.error(e.message)
      setLoading(false)
    }
  }
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 400 }}>
        <div className="modal-header">
          <span className="modal-title">Cancel Order #{order.id}</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>
            Cancel this order? Stock will be restored automatically.
          </p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Keep Order</button>
          <button className="btn btn-danger" onClick={confirm} disabled={loading}>
            {loading ? 'Cancelling...' : 'Cancel Order'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [deleting, setDeleting] = useState(null)

  const load = () => {
    setLoading(true)
    getOrders().then(setOrders).catch(e => toast.error(e.message)).finally(() => setLoading(false))
  }

  useEffect(load, [])

  return (
    <div>
      <div className="page-header">
        <div className="page-header-inner">
          <div>
            <h2 className="page-title">Orders</h2>
            <p className="page-subtitle">{orders.length} total</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <Plus /> New Order
          </button>
        </div>
      </div>

      <div className="page-body">
        <div className="card">
          {loading ? (
            <div className="loading-spinner"><div className="spinner" />Loading orders...</div>
          ) : orders.length === 0 ? (
            <div className="empty-state">
              <ShoppingCart size={36} />
              <h3>No orders yet</h3>
              <p>Place your first order to get started</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(o => (
                    <tr key={o.id}>
                      <td className="text-mono" style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>#{o.id}</td>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{o.customer?.full_name || '—'}</div>
                        <div className="text-dim" style={{ fontSize: '0.72rem' }}>{o.customer?.email}</div>
                      </td>
                      <td className="text-mono text-muted" style={{ fontSize: '0.8rem' }}>
                        {o.items.length} item{o.items.length !== 1 ? 's' : ''}
                      </td>
                      <td className="text-mono" style={{ fontWeight: 700, fontSize: '0.875rem' }}>
                        ${o.total_amount.toFixed(2)}
                      </td>
                      <td>
                        <span className={`badge ${o.status === 'pending' ? 'badge-warning' : 'badge-success'}`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="text-dim text-mono" style={{ fontSize: '0.7rem' }}>
                        {new Date(o.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <Link to={`/orders/${o.id}`} className="btn btn-ghost btn-sm" title="View Details">
                            <Eye />
                          </Link>
                          <button className="btn btn-danger btn-sm" onClick={() => setDeleting(o)} title="Cancel">
                            <Trash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showCreate && (
        <CreateOrderModal onClose={() => setShowCreate(false)} onSaved={() => { setShowCreate(false); load() }} />
      )}
      {deleting && (
        <DeleteConfirm order={deleting} onClose={() => setDeleting(null)} onDeleted={() => { setDeleting(null); load() }} />
      )}
    </div>
  )
}
