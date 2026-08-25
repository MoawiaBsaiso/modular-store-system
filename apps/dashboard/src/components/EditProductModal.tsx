import { useState, useEffect } from 'react'
import type { Product } from '../types'

interface Props {
  product: Product | null
  onSave: (id: string, data: Partial<Product>) => Promise<void>
  onClose: () => void
}

const inp: React.CSSProperties = {
  width: '100%', padding: '10px 12px', boxSizing: 'border-box',
  background: 'var(--salis-bg-surface)',
  border: '1px solid var(--salis-border)',
  borderRadius: '8px', fontSize: '13px',
  color: 'var(--salis-text-primary)', outline: 'none',
  fontFamily: 'inherit',
}

export function EditProductModal({ product, onSave, onClose }: Props) {
  const [form, setForm] = useState({
    title: '', description: '', price: '', category: '', stock: '', sku: '',
  })
  const [isLoading, setLoading] = useState(false)
  const [isSuccess, setSuccess] = useState(false)

  // Populate form when product changes
  useEffect(() => {
    if (!product) return
    setForm({
      title:       product.title,
      description: product.description ?? '',
      price:       String(product.price),
      category:    product.category ?? '',
      stock:       String(product.stock),
      sku:         product.sku,
    })
    setSuccess(false)
  }, [product])

  if (!product) return null

  const set = (k: keyof typeof form, v: string) =>
    setForm(p => ({ ...p, [k]: v }))

  const handleSave = async () => {
    setLoading(true)
    try {
      await onSave(product._id, {
        title:       form.title.trim(),
        description: form.description.trim(),
        price:       +form.price,
        category:    form.category.trim(),
        stock:       +form.stock,
        sku:         form.sku.trim(),
      })
      setSuccess(true)
      setTimeout(() => { setSuccess(false); onClose() }, 1500)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
      {/* Overlay */}
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(26,26,46,0.5)', backdropFilter: 'blur(4px)' }} />

      {/* Modal */}
      <div style={{
        position: 'relative', width: '100%', maxWidth: '480px',
        background: 'var(--salis-bg-base)',
        border: '1px solid var(--salis-border)',
        borderRadius: '16px', padding: '24px',
        boxShadow: '0 24px 80px rgba(26,26,46,0.2)',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', paddingBottom: '16px', borderBottom: '1px solid var(--salis-border)' }}>
          <h2 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--salis-text-primary)', margin: 0 }}>
            تعديل: {product.title}
          </h2>
          <button onClick={onClose} style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--salis-bg-surface)', border: '1px solid var(--salis-border)', borderRadius: '6px', cursor: 'pointer', color: 'var(--salis-text-secondary)', fontSize: '14px' }}>
            ✕
          </button>
        </div>

        {/* Form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--salis-text-secondary)' }}>اسم المنتج</span>
            <input value={form.title} onChange={e => set('title', e.target.value)} style={inp} />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--salis-text-secondary)' }}>رمز SKU</span>
            <input value={form.sku} onChange={e => set('sku', e.target.value)} dir="ltr" style={inp} />
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--salis-text-secondary)' }}>السعر (₪)</span>
              <input type="number" value={form.price} onChange={e => set('price', e.target.value)} min="0" style={inp} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--salis-text-secondary)' }}>الكمية</span>
              <input type="number" value={form.stock} onChange={e => set('stock', e.target.value)} min="0" style={inp} />
            </label>
          </div>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--salis-text-secondary)' }}>الفئة</span>
            <input value={form.category} onChange={e => set('category', e.target.value)} style={inp} />
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--salis-text-secondary)' }}>الوصف</span>
            <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} style={{ ...inp, resize: 'vertical' }} />
          </label>

          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button onClick={handleSave} disabled={isLoading} style={{
              flex: 1, padding: '12px', borderRadius: '10px',
              border: 'none', cursor: isLoading ? 'not-allowed' : 'pointer',
              fontSize: '14px', fontWeight: 700, color: '#fff',
              background: isSuccess ? '#22C55E'
                : isLoading ? 'var(--salis-border)'
                : 'linear-gradient(135deg, #FF6B6B, #FF8E53)',
              transition: 'background 0.3s',
            }}>
              {isSuccess ? '✓ تم الحفظ' : isLoading ? 'جاري الحفظ...' : 'حفظ التعديلات'}
            </button>
            <button onClick={onClose} disabled={isLoading} style={{
              padding: '12px 20px', borderRadius: '10px',
              border: '1px solid var(--salis-border)',
              background: 'transparent', cursor: 'pointer',
              fontSize: '14px', fontWeight: 600,
              color: 'var(--salis-text-secondary)',
            }}>
              إلغاء
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}
