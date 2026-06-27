import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, Trash2, Edit2, Upload, Loader, AlertCircle, Check, BookOpen } from 'lucide-react';
import { ebooksAPI } from '../api';

const EMPTY_FORM = {
  title: '', author: '', price: '', description: '', pages: '',
  is_published: true, ebook_file: null, cover_image: null,
};

const InputStyle = {
  width: '100%', padding: '12px 16px',
  border: '2px solid rgba(123,175,158,0.25)', borderRadius: 12,
  fontSize: 15, outline: 'none', transition: 'border-color 0.2s',
  boxSizing: 'border-box', fontFamily: 'Inter, sans-serif',
};

const LabelStyle = {
  display: 'block', fontSize: 12, fontWeight: 600,
  color: 'var(--text-mid)', marginBottom: 6,
  textTransform: 'uppercase', letterSpacing: '0.08em',
};

const AdminEBooks = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [notice, setNotice] = useState(null); // { type: 'success'|'error', msg }
  const [coverPreview, setCoverPreview] = useState(null);
  const fileRef = useRef();
  const coverRef = useRef();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await ebooksAPI.getAll();
      setBooks(res.data?.results || res.data || []);
    } catch {
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const showNotice = (type, msg) => {
    setNotice({ type, msg });
    setTimeout(() => setNotice(null), 4000);
  };

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showNotice('error', 'Cover must be an image file.'); return;
    }
    setFormData(p => ({ ...p, cover_image: file }));
    const reader = new FileReader();
    reader.onload = ev => setCoverPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      showNotice('error', 'eBook file must be a PDF.'); return;
    }
    if (file.size > 50 * 1024 * 1024) {
      showNotice('error', 'File size must be under 50 MB.'); return;
    }
    setFormData(p => ({ ...p, ebook_file: file }));
  };

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.author.trim() || !formData.price || !formData.pages) {
      showNotice('error', 'Title, author, price and pages are required.'); return;
    }
    if (!editingId && !formData.ebook_file) {
      showNotice('error', 'Please upload a PDF file.'); return;
    }

    const fd = new FormData();
    fd.append('title', formData.title.trim());
    fd.append('author', formData.author.trim());
    fd.append('description', formData.description.trim());
    fd.append('price', formData.price);
    fd.append('pages', formData.pages);
    fd.append('is_published', formData.is_published);
    if (formData.ebook_file) fd.append('ebook_file', formData.ebook_file);
    if (formData.cover_image) fd.append('cover_image', formData.cover_image);

    setSaving(true);
    try {
      if (editingId) {
        await ebooksAPI.update(editingId, fd);
        showNotice('success', 'eBook updated successfully.');
      } else {
        await ebooksAPI.create(fd);
        showNotice('success', 'eBook added successfully.');
      }
      resetForm();
      load();
    } catch (err) {
      const msg = err?.response?.data ? JSON.stringify(err.response.data) : 'Save failed. Please try again.';
      showNotice('error', msg);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (book) => {
    setFormData({
      title: book.title, author: book.author, price: book.price,
      description: book.description || '', pages: book.pages,
      is_published: book.is_published, ebook_file: null, cover_image: null,
    });
    setCoverPreview(book.cover_image_url || null);
    setEditingId(book.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await ebooksAPI.delete(id);
      showNotice('success', 'eBook deleted.');
      load();
    } catch {
      showNotice('error', 'Delete failed. Please try again.');
    }
  };

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setEditingId(null);
    setShowForm(false);
    setCoverPreview(null);
    if (fileRef.current) fileRef.current.value = '';
    if (coverRef.current) coverRef.current.value = '';
  };

  return (
    <div style={{ paddingTop: 100, paddingBottom: 60, background: 'var(--page-bg)', minHeight: '100vh' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 2rem' }}>

        {/* Notice */}
        {notice && (
          <div style={{
            position: 'fixed', top: 90, right: 24, zIndex: 9999,
            background: notice.type === 'success' ? '#EDFAF3' : '#FFF0F0',
            border: `1px solid ${notice.type === 'success' ? '#6ECC9A' : '#F6A8A8'}`,
            borderRadius: 12, padding: '12px 20px', boxShadow: 'var(--shadow-medium)',
            display: 'flex', alignItems: 'center', gap: 10, maxWidth: 380,
            animation: 'slideIn 0.2s ease',
          }}>
            {notice.type === 'success'
              ? <Check size={16} color="#2D7A4E" />
              : <AlertCircle size={16} color="#D46464" />}
            <span style={{ fontSize: 14, color: notice.type === 'success' ? '#2D7A4E' : '#D46464' }}>
              {notice.msg}
            </span>
          </div>
        )}

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40, flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: 32, color: 'var(--text-dark)', margin: 0 }}>
              eBooks Management
            </h1>
            <p style={{ color: 'var(--text-light)', marginTop: 6 }}>Upload and manage digital books for sale</p>
          </div>
          <button
            onClick={() => { resetForm(); setShowForm(!showForm); }}
            style={{
              background: 'linear-gradient(135deg, var(--sage), var(--sage-dark))',
              color: 'white', padding: '14px 24px', borderRadius: 12,
              fontWeight: 600, fontSize: 15, border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 8,
              boxShadow: '0 6px 20px rgba(123,175,158,0.35)',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <Plus size={18} /> Add New Book
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div style={{
            background: 'white', borderRadius: 20, padding: '2rem',
            marginBottom: 40, boxShadow: 'var(--shadow-medium)',
            animation: 'fadeInUp 0.3s ease',
          }}>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 24, color: 'var(--text-dark)', marginBottom: 28 }}>
              {editingId ? 'Edit eBook' : 'Add New eBook'}
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              {[
                { key: 'title', label: 'Book Title *', placeholder: 'e.g., Managing Anxiety' },
                { key: 'author', label: 'Author Name *', placeholder: 'e.g., Dr. Amina Hassan' },
              ].map(f => (
                <div key={f.key}>
                  <label style={LabelStyle}>{f.label}</label>
                  <input
                    type="text" value={formData[f.key]} maxLength={255}
                    placeholder={f.placeholder}
                    onChange={e => setFormData(p => ({ ...p, [f.key]: e.target.value }))}
                    style={InputStyle}
                    onFocus={e => e.target.style.borderColor = 'var(--sage)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(123,175,158,0.25)'}
                  />
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              {[
                { key: 'price', label: 'Price (KES) *', placeholder: '499', type: 'number' },
                { key: 'pages', label: 'Number of Pages *', placeholder: '256', type: 'number' },
              ].map(f => (
                <div key={f.key}>
                  <label style={LabelStyle}>{f.label}</label>
                  <input
                    type={f.type} value={formData[f.key]} min="0"
                    placeholder={f.placeholder}
                    onChange={e => setFormData(p => ({ ...p, [f.key]: e.target.value }))}
                    style={InputStyle}
                    onFocus={e => e.target.style.borderColor = 'var(--sage)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(123,175,158,0.25)'}
                  />
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={LabelStyle}>Description</label>
              <textarea
                value={formData.description} rows={3} maxLength={2000}
                placeholder="Brief description of the book…"
                onChange={e => setFormData(p => ({ ...p, description: e.target.value }))}
                style={{ ...InputStyle, resize: 'vertical' }}
                onFocus={e => e.target.style.borderColor = 'var(--sage)'}
                onBlur={e => e.target.style.borderColor = 'rgba(123,175,158,0.25)'}
              />
            </div>

            {/* File uploads */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              <div>
                <label style={LabelStyle}>Cover Image (optional)</label>
                <div
                  onClick={() => coverRef.current?.click()}
                  style={{
                    border: '2px dashed rgba(123,175,158,0.4)', borderRadius: 12,
                    padding: '1rem', cursor: 'pointer', textAlign: 'center',
                    transition: 'all 0.2s', background: 'rgba(123,175,158,0.04)',
                    minHeight: 120, display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(123,175,158,0.1)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(123,175,158,0.04)'}
                >
                  {coverPreview
                    ? <img src={coverPreview} alt="Cover preview" style={{ maxHeight: 100, borderRadius: 8 }} />
                    : <>
                      <Upload size={24} color="var(--sage)" />
                      <span style={{ fontSize: 13, color: 'var(--text-light)' }}>Click to upload cover image</span>
                    </>
                  }
                </div>
                <input ref={coverRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handleCoverChange} />
              </div>

              <div>
                <label style={LabelStyle}>eBook PDF File {!editingId && '*'}</label>
                <div
                  onClick={() => fileRef.current?.click()}
                  style={{
                    border: '2px dashed rgba(123,175,158,0.4)', borderRadius: 12,
                    padding: '1rem', cursor: 'pointer', textAlign: 'center',
                    transition: 'all 0.2s', background: 'rgba(123,175,158,0.04)',
                    minHeight: 120, display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(123,175,158,0.1)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(123,175,158,0.04)'}
                >
                  <BookOpen size={24} color={formData.ebook_file ? 'var(--sage-dark)' : 'var(--sage)'} />
                  <span style={{ fontSize: 13, color: 'var(--text-light)' }}>
                    {formData.ebook_file ? `✓ ${formData.ebook_file.name}` : (editingId ? 'Click to replace PDF' : 'Click to upload PDF')}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--text-light)' }}>PDF only · max 50 MB</span>
                </div>
                <input ref={fileRef} type="file" accept="application/pdf" style={{ display: 'none' }} onChange={handleFileChange} />
              </div>
            </div>

            {/* Published toggle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <button
                type="button"
                onClick={() => setFormData(p => ({ ...p, is_published: !p.is_published }))}
                style={{
                  width: 48, height: 26, borderRadius: 13, border: 'none', cursor: 'pointer',
                  background: formData.is_published ? 'var(--sage)' : '#CCC',
                  position: 'relative', transition: 'background 0.2s',
                }}
              >
                <div style={{
                  width: 20, height: 20, borderRadius: '50%', background: 'white',
                  position: 'absolute', top: 3,
                  left: formData.is_published ? 25 : 3,
                  transition: 'left 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                }} />
              </button>
              <label style={{ fontSize: 14, color: 'var(--text-mid)', fontWeight: 500, cursor: 'pointer' }}
                onClick={() => setFormData(p => ({ ...p, is_published: !p.is_published }))}>
                {formData.is_published ? 'Published (visible to public)' : 'Draft (hidden from public)'}
              </label>
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={handleSubmit} disabled={saving}
                style={{
                  flex: 1, background: saving ? 'rgba(123,175,158,0.5)' : 'linear-gradient(135deg, var(--sage), var(--sage-dark))',
                  color: 'white', padding: '14px', borderRadius: 12, fontWeight: 600,
                  fontSize: 15, border: 'none', cursor: saving ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}
              >
                {saving ? <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} /> : null}
                {saving ? 'Saving…' : editingId ? 'Update eBook' : 'Add eBook'}
              </button>
              <button
                onClick={resetForm}
                style={{
                  flex: 1, background: '#EEE', color: 'var(--text-dark)', padding: '14px',
                  borderRadius: 12, fontWeight: 600, fontSize: 15, border: 'none', cursor: 'pointer',
                }}
              >Cancel</button>
            </div>
          </div>
        )}

        {/* Books list */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-light)' }}>
            <Loader size={28} style={{ animation: 'spin 1s linear infinite' }} />
          </div>
        )}

        {!loading && books.length === 0 && !showForm && (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-light)' }}>
            <BookOpen size={48} style={{ marginBottom: 16, opacity: 0.4 }} />
            <p style={{ fontSize: 16 }}>No eBooks yet. Add your first one above.</p>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 24 }}>
          {books.map(book => (
            <div key={book.id} style={{
              background: 'white', borderRadius: 16, overflow: 'hidden',
              boxShadow: 'var(--shadow-soft)', transition: 'box-shadow 0.2s',
            }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-medium)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-soft)'}
            >
              {/* Cover */}
              <div style={{
                height: 140, background: 'linear-gradient(135deg, var(--sage-light), var(--teal-light))',
                display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
              }}>
                {book.cover_image_url
                  ? <img src={book.cover_image_url} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ fontSize: 60 }}>📚</span>
                }
              </div>

              <div style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                  <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: 16, color: 'var(--text-dark)', lineHeight: 1.3, flex: 1, paddingRight: 8 }}>
                    {book.title}
                  </h3>
                  <span style={{
                    fontSize: 11, fontWeight: 600, padding: '3px 8px', borderRadius: 100,
                    background: book.is_published ? 'rgba(123,175,158,0.15)' : 'rgba(212,149,106,0.15)',
                    color: book.is_published ? 'var(--sage-dark)' : 'var(--amber)',
                    whiteSpace: 'nowrap',
                  }}>
                    {book.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <div style={{ color: 'var(--amber)', fontSize: 12, marginBottom: 8 }}>By {book.author}</div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 16, fontSize: 12, color: 'var(--text-light)' }}>
                  <div><strong style={{ color: 'var(--teal)' }}>KES {Number(book.price).toLocaleString()}</strong></div>
                  <div>{book.pages} pages</div>
                  <div>{book.purchase_count} sold</div>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => handleEdit(book)} style={{
                    flex: 1, background: 'rgba(123,175,158,0.1)', color: 'var(--sage-dark)',
                    padding: '9px', borderRadius: 8, fontWeight: 600, fontSize: 12,
                    border: '1px solid rgba(123,175,158,0.3)', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                    transition: 'all 0.2s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(123,175,158,0.2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(123,175,158,0.1)'}
                  >
                    <Edit2 size={13} /> Edit
                  </button>
                  <button onClick={() => handleDelete(book.id, book.title)} style={{
                    flex: 1, background: '#FFF0F0', color: '#D46464',
                    padding: '9px', borderRadius: 8, fontWeight: 600, fontSize: 12,
                    border: '1px solid #F6A8A8', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                    transition: 'all 0.2s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = '#FFE5E5'}
                    onMouseLeave={e => e.currentTarget.style.background = '#FFF0F0'}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
        @keyframes fadeInUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }
        @keyframes slideIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }
      `}</style>
    </div>
  );
};

export default AdminEBooks;
