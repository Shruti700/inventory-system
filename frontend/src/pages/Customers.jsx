import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, AlertTriangle, Users, Mail, Phone } from 'lucide-react'
import toast from 'react-hot-toast'
import { getCustomers, createCustomer, deleteCustomer } from '../utils/api'
import api from '../utils/api'

const EMPTY = { full_name: '', email: '', phone: '' }

function CustomerModal({ customer, onClose, onSaved }) {
  const isEdit = !!customer
  const [form, setForm] = useState(
    isEdit ? { full_name: customer.full_name, email: customer.email, phone: customer.phone || '' } : EMPTY
  )
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState(null)

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    if (!form.full_name.trim() || !form.email.trim()) {
      setErr('Name and email are required.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setErr('Please enter a valid email address.')
      return
    }
    setLoading(true)
    setErr(null)
    try {
      if (isEdit) {
        await api.put(`/customers/${customer.id}`, form)
        toast.success('Customer updated')
      } else {
        await createCustomer(form)
        toast.success('Customer added')
      }
      onSaved()
    } catch (e) {
      setErr(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <span className="modal-title">{isEdit ? 'Edit Customer' : 'New Customer'}</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {err && <div className="alert alert-danger"><AlertTriangle />{err}</div>}
          <div className="form-grid">
            <div className="form-group">
              <label>Full Name *</label>
              <input
                value={form.full_name}
                onChange={e => set('full_name', e.target.value)}
                placeholder="John Doe"
              />
            </div>
            <div className="form-group">
              <label>Email Address *</label>
              <input
                type="email"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="john@example.com"
              />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={e => set('phone', e.target.value)}
                placeholder="+1 (555) 000-0000"
              />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={loading}>
            {loading ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Customer'}
          </button>
        </div>
      </div>
    </div>
  )
}

function DeleteConfirm({ customer, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false)
  const confirm = async () => {
    setLoading(true)
    try {
      await deleteCustomer(customer.id)
      toast.success('Customer removed')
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
          <span className="modal-title">Remove Customer</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>
            Remove <strong>{customer.full_name}</strong>? Associated orders may be affected.
          </p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={confirm} disabled={loading}>
            {loading ? 'Removing...' : 'Remove'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Customers() {
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)   // null | 'create' | customer object (edit)
  const [deleting, setDeleting] = useState(null)

  const load = () => {
    setLoading(true)
    getCustomers().then(setCustomers).catch(e => toast.error(e.message)).finally(() => setLoading(false))
  }

  useEffect(load, [])

  return (
    <div>
      <div className="page-header">
        <div className="page-header-inner">
          <div>
            <h2 className="page-title">Customers</h2>
            <p className="page-subtitle">{customers.length} registered</p>
          </div>
          <button className="btn btn-primary" onClick={() => setModal('create')}>
            <Plus /> Add Customer
          </button>
        </div>
      </div>

      <div className="page-body">
        <div className="card">
          {loading ? (
            <div className="loading-spinner"><div className="spinner" />Loading customers...</div>
          ) : customers.length === 0 ? (
            <div className="empty-state">
              <Users size={36} />
              <h3>No customers yet</h3>
              <p>Add your first customer to start placing orders</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Added</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map(c => (
                    <tr key={c.id}>
                      <td className="text-mono text-dim" style={{ fontSize: '0.75rem' }}>#{c.id}</td>
                      <td style={{ fontWeight: 600 }}>{c.full_name}</td>
                      <td>
                        <div className="flex items-center gap-2 text-muted" style={{ fontSize: '0.875rem' }}>
                          <Mail size={13} />{c.email}
                        </div>
                      </td>
                      <td>
                        {c.phone ? (
                          <div className="flex items-center gap-2 text-muted" style={{ fontSize: '0.875rem' }}>
                            <Phone size={13} />{c.phone}
                          </div>
                        ) : <span className="text-dim">—</span>}
                      </td>
                      <td className="text-dim text-mono" style={{ fontSize: '0.7rem' }}>
                        {new Date(c.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button className="btn btn-ghost btn-sm" onClick={() => setModal(c)} title="Edit">
                            <Pencil />
                          </button>
                          {/* <button className="btn btn-danger btn-sm" onClick={() => setDeleting(c)} title="Delete">
                            <Trash2 />
                          </button>  */}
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

      {modal && (
        <CustomerModal
          customer={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load() }}
        />
      )}
      {deleting && (
        <DeleteConfirm
          customer={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={() => { setDeleting(null); load() }}
        />
      )}
    </div>
  )
} 