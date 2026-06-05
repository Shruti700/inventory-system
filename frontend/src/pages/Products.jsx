import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, AlertTriangle, Package } from 'lucide-react'
import toast from 'react-hot-toast'
import { getProducts, createProduct, updateProduct, deleteProduct } from '../utils/api'

const EMPTY_FORM = { name: '', sku: '', price: '', quantity: '', description: '' }

function ProductModal({ product, onClose, onSaved }) {
  const [form, setForm] = useState(product || EMPTY_FORM)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState(null)
  const isEdit = !!product

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const submit = async () => {
    if (!form.name || !form.sku || form.price === '' || form.quantity === '') {
      setErr('Name, SKU, price, and quantity are required.')
      return
    }
    const payload = {
      ...form,
      price: parseFloat(form.price),
      quantity: parseInt(form.quantity, 10),
    }
    setLoading(true)
    setErr(null)
    try {
      if (isEdit) {
        await updateProduct(product.id, payload)
        toast.success('Product updated')
      } else {
        await createProduct(payload)
        toast.success('Product created')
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
          <span className="modal-title">{isEdit ? 'Edit Product' : 'New Product'}</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {err && <div className="alert alert-danger"><AlertTriangle />{err}</div>}
          <div className="form-grid">
            <div className="form-grid form-grid-2">
              <div className="form-group">
                <label>Product Name *</label>
                <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Widget Pro" />
              </div>
              <div className="form-group">
                <label>SKU / Code *</label>
                <input value={form.sku} onChange={e => set('sku', e.target.value)} placeholder="e.g. WGT-001" />
              </div>
            </div>
            <div className="form-grid form-grid-2">
              <div className="form-group">
                <label>Price ($) *</label>
                <input type="number" min="0" step="0.01" value={form.price} onChange={e => set('price', e.target.value)} placeholder="0.00" />
              </div>
              <div className="form-group">
                <label>Quantity *</label>
                <input type="number" min="0" step="1" value={form.quantity} onChange={e => set('quantity', e.target.value)} placeholder="0" />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description || ''} onChange={e => set('description', e.target.value)} placeholder="Optional product description..." rows={3} />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={submit} disabled={loading}>
            {loading ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </div>
    </div>
  )
}

function DeleteConfirm({ product, onClose, onDeleted }) {
  const [loading, setLoading] = useState(false)
  const confirm = async () => {
    setLoading(true)
    try {
      await deleteProduct(product.id)
      toast.success('Product deleted')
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
          <span className="modal-title">Delete Product</span>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--text-2)', fontSize: '0.9rem' }}>
            Are you sure you want to delete <strong>{product.name}</strong>? This cannot be undone.
          </p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-danger" onClick={confirm} disabled={loading}>
            {loading ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null) // null | 'create' | product (edit)
  const [deleting, setDeleting] = useState(null)

  const load = () => {
    setLoading(true)
    getProducts().then(setProducts).catch(e => toast.error(e.message)).finally(() => setLoading(false))
  }

  useEffect(load, [])

  return (
    <div>
      <div className="page-header">
        <div className="page-header-inner">
          <div>
            <h2 className="page-title">Products</h2>
            <p className="page-subtitle">{products.length} item{products.length !== 1 ? 's' : ''}</p>
          </div>
          <button className="btn btn-primary" onClick={() => setModal('create')}>
            <Plus /> Add Product
          </button>
        </div>
      </div>

      <div className="page-body">
        <div className="card">
          {loading ? (
            <div className="loading-spinner"><div className="spinner" />Loading products...</div>
          ) : products.length === 0 ? (
            <div className="empty-state">
              <Package size={36} />
              <h3>No products yet</h3>
              <p>Add your first product to get started</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Added</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(p => (
                    <tr key={p.id}>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{p.name}</div>
                        {p.description && <div className="text-dim" style={{ fontSize: '0.75rem', marginTop: 2 }}>{p.description.slice(0, 50)}{p.description.length > 50 ? '...' : ''}</div>}
                      </td>
                      <td><span className="sku">{p.sku}</span></td>
                      <td className="text-mono" style={{ fontSize: '0.875rem' }}>${p.price.toFixed(2)}</td>
                      <td>
                        <span className={`badge ${p.quantity === 0 ? 'badge-danger' : p.quantity <= 10 ? 'badge-warning' : 'badge-success'}`}>
                          {p.quantity}
                        </span>
                      </td>
                      <td className="text-dim text-mono" style={{ fontSize: '0.7rem' }}>
                        {new Date(p.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <button className="btn btn-ghost btn-sm" onClick={() => setModal(p)} title="Edit">
                            <Pencil />
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => setDeleting(p)} title="Delete">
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

      {(modal === 'create' || (modal && modal !== 'create')) && (
        <ProductModal
          product={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load() }}
        />
      )}

      {deleting && (
        <DeleteConfirm
          product={deleting}
          onClose={() => setDeleting(null)}
          onDeleted={() => { setDeleting(null); load() }}
        />
      )}
    </div>
  )
}
