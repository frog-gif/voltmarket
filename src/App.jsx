import { useState, useEffect } from 'react'
import { supabase } from './supabase'

const DUMMY_PRODUCTS = [
  {
    id: 'dummy-1',
    name: 'Samsung Galaxy S23 Ultra',
    description: 'Brand new, sealed box. 256GB Phantom Black. 200MP camera, S-Pen included.',
    price: 285000,
    image_url: null,
    whatsapp: '+92 312 1234567',
    emoji: '📱',
  },
  {
    id: 'dummy-2',
    name: 'Dell XPS 15 Laptop',
    description: 'Used 8 months. Core i7 12th Gen, 16GB RAM, 512GB SSD. Light scratches on lid.',
    price: 195000,
    image_url: null,
    whatsapp: '+92 333 9876543',
    emoji: '💻',
  },
  {
    id: 'dummy-3',
    name: 'Sony WH-1000XM5',
    description: 'Excellent condition. Industry-leading noise cancellation. Comes with original case.',
    price: 42000,
    image_url: null,
    whatsapp: '+92 321 5554443',
    emoji: '🎧',
  },
]

export default function App() {
  const [tab, setTab] = useState('browse')
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalProduct, setModalProduct] = useState(null)

  // Sell form state
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [formName, setFormName] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formPrice, setFormPrice] = useState('')
  const [formWhatsapp, setFormWhatsapp] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitStatus, setSubmitStatus] = useState(null)

  useEffect(() => {
    if (tab === 'browse') loadProducts()
  }, [tab])

  async function loadProducts() {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setProducts([...(data || []), ...DUMMY_PRODUCTS])
    } catch {
      setProducts(DUMMY_PRODUCTS)
    }
    setLoading(false)
  }

  function handleImageChange(file) {
    if (!file) return
    setImageFile(file)
    const reader = new FileReader()
    reader.onload = (e) => setImagePreview(e.target.result)
    reader.readAsDataURL(file)
  }

  async function submitProduct() {
    if (!formName || !formDesc || !formPrice || !formWhatsapp) {
      setSubmitStatus({ type: 'error', msg: 'Please fill in all fields.' })
      return
    }

    setSubmitting(true)
    setSubmitStatus(null)

    try {
      let image_url = null

      if (imageFile) {
        const ext = imageFile.name.split('.').pop()
        const filename = `product-${Date.now()}.${ext}`
        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filename, imageFile, { contentType: imageFile.type })

        if (!uploadError) {
          const { data: urlData } = supabase.storage
            .from('product-images')
            .getPublicUrl(filename)
          image_url = urlData.publicUrl
        }
      }

      const { error } = await supabase.from('products').insert([
        {
          name: formName,
          description: formDesc,
          price: parseFloat(formPrice),
          whatsapp: formWhatsapp,
          image_url,
        },
      ])

      if (error) throw error

      setSubmitStatus({ type: 'success', msg: 'Product listed! Switching to browse…' })
      setFormName('')
      setFormDesc('')
      setFormPrice('')
      setFormWhatsapp('')
      setImageFile(null)
      setImagePreview(null)
      setTimeout(() => { setTab('browse'); setSubmitStatus(null) }, 1500)
    } catch (e) {
      setSubmitStatus({ type: 'error', msg: 'Something went wrong. Check your Supabase setup.' })
    }

    setSubmitting(false)
  }

  return (
    <>
      <nav style={styles.nav}>
        <div style={styles.logo}>Volt<span style={{ color: 'var(--text)' }}>Market</span></div>
        <div style={styles.tabs}>
          <button style={{ ...styles.tab, ...(tab === 'browse' ? styles.tabActive : {}) }} onClick={() => setTab('browse')}>Browse</button>
          <button style={{ ...styles.tab, ...(tab === 'sell' ? styles.tabActive : {}) }} onClick={() => setTab('sell')}>Sell</button>
        </div>
      </nav>

      {tab === 'browse' && (
        <div>
          <div style={styles.hero}>
            <span style={styles.heroLabel}>Electronics Marketplace</span>
            <h1 style={styles.heroH1}>Find your next<br /><em style={{ color: 'var(--accent)', fontStyle: 'normal' }}>great deal</em></h1>
          </div>

          <div style={styles.browseSection}>
            <div style={styles.browseHeader}>
              <h2 style={styles.browseTitle}>Listed products</h2>
              <span style={styles.countBadge}>{products.length} item{products.length !== 1 ? 's' : ''}</span>
            </div>

            {loading ? (
              <div style={styles.loadingRow}>
                <div style={styles.spinner} />
                Loading products…
              </div>
            ) : products.length === 0 ? (
              <div style={styles.emptyState}>
                <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>📦</span>
                <p style={{ fontFamily: 'Syne, sans-serif' }}>No products yet. Be the first seller!</p>
              </div>
            ) : (
              <div style={styles.grid}>
                {products.map((p) => (
                  <div key={p.id} style={styles.card}>
                    {p.image_url ? (
                      <img src={p.image_url} alt={p.name} style={styles.cardImg} />
                    ) : (
                      <div style={styles.cardImgPlaceholder}>{p.emoji || '📦'}</div>
                    )}
                    <div style={styles.cardBody}>
                      <div style={styles.cardName}>{p.name}</div>
                      <div style={styles.cardDesc}>{p.description}</div>
                      <div style={styles.cardFooter}>
                        <span style={styles.price}>PKR {Number(p.price).toLocaleString()}</span>
                        <button style={styles.purchaseBtn} onClick={() => setModalProduct(p)}>Purchase</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'sell' && (
        <div style={styles.sellSection}>
          <h2 style={styles.sellTitle}>List a product</h2>
          <p style={styles.sellSubtitle}>Fill in the details and your product goes live instantly.</p>

          <div style={styles.formCard}>
            <div
              style={{ ...styles.dropZone, ...(dragOver ? styles.dropZoneHover : {}) }}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); handleImageChange(e.dataTransfer.files[0]) }}
              onClick={() => document.getElementById('file-input').click()}
            >
              <input
                id="file-input"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => handleImageChange(e.target.files[0])}
              />
              {imagePreview ? (
                <img src={imagePreview} alt="preview" style={{ maxHeight: 200, maxWidth: '100%', borderRadius: 8, objectFit: 'contain' }} />
              ) : (
                <>
                  <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.75rem' }}>🖼️</span>
                  <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 600, fontSize: 14, display: 'block', marginBottom: 4 }}>
                    Drag & drop your product photo
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>or click to browse — JPG, PNG, WEBP</span>
                </>
              )}
            </div>
          </div>

          <div style={styles.formCard}>
            <div style={{ marginBottom: 14 }}>
              <label style={styles.label}>Product name</label>
              <input value={formName} onChange={e => setFormName(e.target.value)} placeholder="e.g. Sony WH-1000XM5 Headphones" />
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={styles.label}>Description</label>
              <textarea value={formDesc} onChange={e => setFormDesc(e.target.value)} placeholder="Condition, specs, included accessories…" />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div>
                <label style={styles.label}>Price (PKR)</label>
                <input type="number" value={formPrice} onChange={e => setFormPrice(e.target.value)} placeholder="15000" min="0" />
              </div>
              <div>
                <label style={styles.label}>Your WhatsApp number</label>
                <input value={formWhatsapp} onChange={e => setFormWhatsapp(e.target.value)} placeholder="+92 300 0000000" />
              </div>
            </div>
          </div>

          <button
            style={{ ...styles.btnPrimary, ...styles.btnFull, ...(submitting ? { opacity: 0.5, cursor: 'not-allowed' } : {}) }}
            onClick={submitProduct}
            disabled={submitting}
          >
            {submitting ? 'Uploading…' : '⚡ List Product'}
          </button>

          {submitStatus && (
            <div style={{
              ...styles.statusMsg,
              ...(submitStatus.type === 'success' ? styles.statusSuccess : styles.statusError)
            }}>
              {submitStatus.type === 'success' ? '✓ ' : '⚠ '}{submitStatus.msg}
            </div>
          )}
        </div>
      )}

      {modalProduct && (
        <div style={styles.backdrop} onClick={(e) => { if (e.target === e.currentTarget) setModalProduct(null) }}>
          <div style={styles.modal}>
            <button style={styles.modalClose} onClick={() => setModalProduct(null)}>✕</button>
            <div style={styles.modalIcon}>📱</div>
            <h3 style={styles.modalTitle}>Contact seller</h3>
            <p style={styles.modalRef}>{modalProduct.name}</p>
            <div style={styles.contactBlock}>
              <div style={styles.phoneIcon}>📞</div>
              <div>
                <div style={styles.phoneLabel}>WhatsApp</div>
                <div style={styles.phoneNumber}>{modalProduct.whatsapp || 'Not provided'}</div>
              </div>
            </div>
            <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: '1rem', lineHeight: 1.5 }}>
              Message the seller directly on WhatsApp to negotiate and arrange pickup or delivery.
            </p>
          </div>
        </div>
      )}
    </>
  )
}

const styles = {
  nav: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '1rem 2rem', borderBottom: '1px solid var(--border)',
    position: 'sticky', top: 0, background: 'rgba(10,10,15,0.92)',
    backdropFilter: 'blur(12px)', zIndex: 100,
  },
  logo: {
    fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.4rem',
    letterSpacing: '-0.02em', color: 'var(--accent)',
  },
  tabs: {
    display: 'flex', gap: 4, background: 'var(--surface2)',
    border: '1px solid var(--border)', borderRadius: 10, padding: 4,
  },
  tab: {
    padding: '6px 20px', borderRadius: 7, fontFamily: 'Syne, sans-serif',
    fontWeight: 500, fontSize: 13, cursor: 'pointer', border: 'none',
    background: 'transparent', color: 'var(--muted)', letterSpacing: '0.02em',
    transition: 'all 0.2s',
  },
  tabActive: { background: 'var(--accent)', color: '#0a0a0f' },
  hero: { padding: '3rem 2rem 1.5rem', textAlign: 'center' },
  heroLabel: {
    display: 'inline-block', fontFamily: 'Syne, sans-serif', fontSize: 11,
    fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase',
    color: 'var(--accent)', border: '1px solid rgba(232,255,71,0.3)',
    padding: '4px 14px', borderRadius: 100, marginBottom: '1rem',
  },
  heroH1: {
    fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 'clamp(2rem, 5vw, 3.2rem)',
    letterSpacing: '-0.03em', lineHeight: 1.1,
  },
  browseSection: { padding: '0 2rem 4rem' },
  browseHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' },
  browseTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.6rem', letterSpacing: '-0.02em' },
  countBadge: {
    fontFamily: 'Syne, sans-serif', fontSize: 12, fontWeight: 700,
    background: 'var(--surface2)', border: '1px solid var(--border)',
    color: 'var(--muted)', padding: '4px 12px', borderRadius: 100,
  },
  loadingRow: { display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '3rem', gap: 8, color: 'var(--muted)', fontSize: 14 },
  spinner: {
    width: 18, height: 18, border: '2px solid var(--border2)',
    borderTopColor: 'var(--accent)', borderRadius: '50%',
    animation: 'spin 0.7s linear infinite',
  },
  emptyState: { textAlign: 'center', padding: '4rem 2rem', color: 'var(--muted)' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 },
  card: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 16, overflow: 'hidden', cursor: 'pointer',
    transition: 'border-color 0.2s, transform 0.2s',
  },
  cardImg: { width: '100%', height: 200, objectFit: 'cover', display: 'block', background: 'var(--surface2)' },
  cardImgPlaceholder: {
    width: '100%', height: 200, background: 'var(--surface2)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem',
  },
  cardBody: { padding: '1rem' },
  cardName: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 15, marginBottom: 6, letterSpacing: '-0.01em' },
  cardDesc: {
    fontSize: 13, color: 'var(--muted)', lineHeight: 1.5, marginBottom: 10,
    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
  },
  cardFooter: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)',
  },
  price: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 17, color: 'var(--accent)' },
  purchaseBtn: {
    padding: '7px 16px', fontSize: 12, borderRadius: 6, background: 'var(--accent)',
    color: '#0a0a0f', fontFamily: 'Syne, sans-serif', fontWeight: 700,
    border: 'none', cursor: 'pointer', letterSpacing: '0.03em',
  },
  sellSection: { maxWidth: 640, margin: '0 auto', padding: '2rem 2rem 4rem' },
  sellTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.6rem', marginBottom: '0.4rem', letterSpacing: '-0.02em' },
  sellSubtitle: { color: 'var(--muted)', fontSize: 14, marginBottom: '2rem' },
  formCard: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 14, padding: '1.5rem', marginBottom: '1rem',
  },
  dropZone: {
    border: '2px dashed var(--border2)', borderRadius: 12, padding: '2.5rem',
    textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s',
    background: 'var(--surface2)',
  },
  dropZoneHover: { borderColor: 'var(--accent)', background: 'rgba(232,255,71,0.04)' },
  label: {
    display: 'block', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em',
    color: 'var(--muted)', marginBottom: 6, fontFamily: 'Syne, sans-serif',
  },
  btnPrimary: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    padding: '14px 22px', borderRadius: 8, fontFamily: 'Syne, sans-serif',
    fontWeight: 700, fontSize: 14, letterSpacing: '0.04em', cursor: 'pointer',
    border: 'none', background: 'var(--accent)', color: '#0a0a0f', transition: 'all 0.15s',
  },
  btnFull: { width: '100%' },
  statusMsg: { padding: '12px 16px', borderRadius: 8, fontSize: 13, marginTop: 12 },
  statusSuccess: { background: 'rgba(0,200,100,0.1)', border: '1px solid rgba(0,200,100,0.25)', color: 'var(--success)' },
  statusError: { background: 'rgba(255,90,90,0.1)', border: '1px solid rgba(255,90,90,0.25)', color: 'var(--danger)' },
  backdrop: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
    zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center',
    backdropFilter: 'blur(4px)',
  },
  modal: {
    background: 'var(--surface)', border: '1px solid var(--border2)',
    borderRadius: 20, padding: '2rem', maxWidth: 380, width: '90%',
    position: 'relative', animation: 'fadeUp 0.2s ease',
  },
  modalClose: {
    position: 'absolute', top: '1rem', right: '1rem', background: 'var(--surface2)',
    border: '1px solid var(--border)', color: 'var(--muted)', width: 32, height: 32,
    borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', fontSize: 16,
  },
  modalIcon: {
    width: 52, height: 52, background: 'rgba(232,255,71,0.12)', borderRadius: 14,
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, marginBottom: '1rem',
  },
  modalTitle: { fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '1.2rem', marginBottom: 4, letterSpacing: '-0.01em' },
  modalRef: { fontSize: 13, color: 'var(--muted)', marginBottom: '1.5rem' },
  contactBlock: {
    background: 'var(--surface2)', border: '1px solid var(--border2)',
    borderRadius: 12, padding: '1rem 1.25rem', display: 'flex', alignItems: 'center', gap: 12,
  },
  phoneIcon: {
    width: 40, height: 40, background: 'rgba(232,255,71,0.15)', borderRadius: 10,
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0,
  },
  phoneLabel: { fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)', fontFamily: 'Syne, sans-serif', marginBottom: 3 },
  phoneNumber: { fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: 18, color: 'var(--accent)' },
}
