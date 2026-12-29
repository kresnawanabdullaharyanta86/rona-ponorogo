import { useCallback, useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';

const EMPTY_FORM = {
  name: '',
  category: '',
  short_description: '',
  description: '',
  address: '',
  image_url: '',
  facilities: '',
  ticket_price: '',
  opening_hours: '',
  activities: '',
  information_source: '',
  is_active: true,
  assessments: {}
};

export default function Admin() {
  const [destinations, setDestinations] = useState([]);
  const [criteria, setCriteria] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [keyword, setKeyword] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [destinationResponse, criteriaResponse] = await Promise.all([
        api.get('/admin/destinations'),
        api.get('/criteria')
      ]);

      setDestinations(destinationResponse.data.data || []);
      setCriteria(criteriaResponse.data.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Gagal mengambil data. Periksa koneksi server dan hak akses admin.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredDestinations = useMemo(() => {
    const search = keyword.toLowerCase().trim();

    if (!search) return destinations;

    return destinations.filter((item) =>
      [item.name, item.category, item.address]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(search))
    );
  }, [destinations, keyword]);

  const activeCount = destinations.filter((item) => item.is_active).length;
  const inactiveCount = destinations.length - activeCount;

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function openCreateForm() {
    setEditingId(null);

    const emptyAssessments = {};
    criteria.forEach((item) => {
      emptyAssessments[item.code] = '';
    });

    setForm({
      ...EMPTY_FORM,
      assessments: emptyAssessments
    });

    setError('');
    setNotice('');
    setFormOpen(true);
  }

  function openEditForm(destination) {
    const existingAssessments = {};

    criteria.forEach((item) => {
      const score = destination.assessments?.[item.code];
      existingAssessments[item.code] =
        score === null || score === undefined ? '' : String(score);
    });

    setEditingId(destination.id);
    setForm({
      name: destination.name || '',
      category: destination.category || '',
      short_description: destination.short_description || '',
      description: destination.description || '',
      address: destination.address || '',
      image_url: destination.image_url || '',
      facilities: destination.facilities || '',
      ticket_price: destination.ticket_price ?? '',
      opening_hours: destination.opening_hours || '',
      activities: destination.activities || '',
      information_source: destination.information_source || '',
      is_active: destination.is_active,
      assessments: existingAssessments
    });

    setError('');
    setNotice('');
    setFormOpen(true);
  }

  function closeForm() {
    if (saving) return;
    setFormOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setNotice('');

    if (!form.name.trim() || !form.category.trim()) {
      setError('Nama wisata dan kategori wajib diisi.');
      return;
    }

    const assessments = {};

    for (const item of criteria) {
      const rawScore = form.assessments[item.code];

      if (rawScore === '' || rawScore === undefined || rawScore === null) {
        setError(`Nilai kriteria "${item.name}" belum diisi.`);
        return;
      }

      const score = Number(rawScore);

      if (
        !Number.isFinite(score) ||
        score < Number(item.scale_min) ||
        score > Number(item.scale_max)
      ) {
        setError(
          `Nilai ${item.name} harus berada di antara ${item.scale_min} dan ${item.scale_max}.`
        );
        return;
      }

      assessments[item.code] = score;
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      category: form.category.trim(),
      ticket_price: form.ticket_price === '' ? null : form.ticket_price,
      assessments
    };

    setSaving(true);

    try {
      if (editingId) {
        await api.put(`/admin/destinations/${editingId}`, payload);
        setNotice('Data wisata berhasil diperbarui.');
      } else {
        await api.post('/admin/destinations', payload);
        setNotice('Wisata baru berhasil ditambahkan.');
      }

      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Gagal menyimpan data wisata. Periksa kembali isian formulir.'
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(destination) {
    const confirmed = window.confirm(
      `Yakin ingin menghapus wisata "${destination.name}"? Data penilaian terkait juga akan dihapus.`
    );

    if (!confirmed) return;

    setError('');
    setNotice('');

    try {
      await api.delete(`/admin/destinations/${destination.id}`);
      setNotice(`Wisata "${destination.name}" berhasil dihapus.`);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || 'Gagal menghapus data wisata.'
      );
    }
  }

  return (
    <section className="section admin-page">
      <div className="admin-heading">
        <div>
          <p className="eyebrow">RONA PONOROGO</p>
          <h1>Dashboard Administrator</h1>
          <p className="muted">
            Kelola destinasi wisata dan nilai kriteria rekomendasi.
          </p>
        </div>

        <button
          type="button"
          className="admin-primary-button"
          onClick={openCreateForm}
        >
          + Tambah Wisata
        </button>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {notice && <div className="admin-alert admin-alert-success">{notice}</div>}

      <div className="admin-stat-grid">
        <article className="admin-stat-card">
          <span>Total Destinasi</span>
          <strong>{destinations.length}</strong>
          <small>Seluruh data wisata</small>
        </article>

        <article className="admin-stat-card">
          <span>Wisata Aktif</span>
          <strong>{activeCount}</strong>
          <small>Ditampilkan kepada pengunjung</small>
        </article>

        <article className="admin-stat-card">
          <span>Wisata Nonaktif</span>
          <strong>{inactiveCount}</strong>
          <small>Tidak ditampilkan kepada pengunjung</small>
        </article>
      </div>

      {formOpen && (
        <form className="admin-form-card" onSubmit={handleSubmit}>
          <div className="admin-form-heading">
            <div>
              <p className="eyebrow">
                {editingId ? 'EDIT DATA' : 'DATA BARU'}
              </p>
              <h2>{editingId ? 'Edit Destinasi Wisata' : 'Tambah Destinasi Wisata'}</h2>
            </div>

            <button
              type="button"
              className="admin-secondary-button"
              onClick={closeForm}
              disabled={saving}
            >
              Tutup
            </button>
          </div>

          <div className="admin-form-grid">
            <label>
              Nama wisata *
              <input
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Contoh: Telaga Ngebel"
                required
              />
            </label>

            <label>
              Kategori *
              <input
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                placeholder="Contoh: Wisata Alam"
                required
              />
            </label>

            <label className="admin-full-width">
              Deskripsi singkat
              <textarea
                rows="2"
                value={form.short_description}
                onChange={(e) => updateField('short_description', e.target.value)}
              />
            </label>

            <label className="admin-full-width">
              Deskripsi lengkap
              <textarea
                rows="5"
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
              />
            </label>

            <label className="admin-full-width">
              Alamat
              <input
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="Alamat lokasi wisata"
              />
            </label>

            <label className="admin-full-width">
              URL gambar
              <input
                type="url"
                value={form.image_url}
                onChange={(e) => updateField('image_url', e.target.value)}
                placeholder="https://..."
              />
            </label>

            {form.image_url && (
              <div className="admin-image-preview admin-full-width">
                <span>Pratinjau gambar</span>
                <img
                  src={form.image_url}
                  alt="Pratinjau destinasi"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            )}

            <label>
              Fasilitas
              <textarea
                rows="3"
                value={form.facilities}
                onChange={(e) => updateField('facilities', e.target.value)}
                placeholder="Contoh: Parkir, toilet, musala"
              />
            </label>

            <label>
              Harga tiket
              <input
                value={form.ticket_price}
                onChange={(e) => updateField('ticket_price', e.target.value)}
                placeholder="Contoh: Rp 10.000"
              />
            </label>

            <label>
              Jam operasional
              <input
                value={form.opening_hours}
                onChange={(e) => updateField('opening_hours', e.target.value)}
                placeholder="Contoh: 08.00–17.00 WIB"
              />
            </label>

            <label>
              Aktivitas
              <textarea
                rows="3"
                value={form.activities}
                onChange={(e) => updateField('activities', e.target.value)}
                placeholder="Aktivitas yang bisa dilakukan"
              />
            </label>

            <label className="admin-full-width">
              Sumber informasi
              <input
                value={form.information_source}
                onChange={(e) => updateField('information_source', e.target.value)}
                placeholder="URL atau nama sumber informasi"
              />
            </label>
          </div>

          <div className="admin-assessment-section">
            <h3>Penilaian Kriteria ER</h3>
            <p className="muted">
              Isi nilai setiap kriteria sesuai hasil penilaian. Nilai tidak boleh
              di luar rentang yang ditentukan.
            </p>

            <div className="admin-assessment-grid">
              {criteria.map((item) => (
                <label key={item.id}>
                  <span>{item.name}</span>
                  <small>
                    Rentang {item.scale_min}–{item.scale_max}
                  </small>
                  <input
                    type="number"
                    step="0.1"
                    min={item.scale_min}
                    max={item.scale_max}
                    value={form.assessments[item.code] ?? ''}
                    onChange={(e) =>
                      setForm((current) => ({
                        ...current,
                        assessments: {
                          ...current.assessments,
                          [item.code]: e.target.value
                        }
                      }))
                    }
                    placeholder="Masukkan nilai"
                    required
                  />
                </label>
              ))}
            </div>
          </div>

          <label className="admin-active-toggle">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => updateField('is_active', e.target.checked)}
            />
            Tampilkan wisata ini kepada pengunjung
          </label>

          <div className="admin-form-actions">
            <button
              type="button"
              className="admin-secondary-button"
              onClick={closeForm}
              disabled={saving}
            >
              Batal
            </button>

            <button
              type="submit"
              className="admin-primary-button"
              disabled={saving}
            >
              {saving ? 'Menyimpan...' : 'Simpan Data'}
            </button>
          </div>
        </form>
      )}

      <div className="admin-table-card">
        <div className="admin-table-heading">
          <div>
            <h2>Data Destinasi Wisata</h2>
            <p className="muted">Daftar seluruh destinasi yang tersimpan.</p>
          </div>

          <input
            className="admin-search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Cari nama atau kategori..."
          />
        </div>

        {loading ? (
          <p className="muted admin-empty">Memuat data wisata...</p>
        ) : filteredDestinations.length === 0 ? (
          <p className="muted admin-empty">Tidak ada data wisata ditemukan.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Destinasi</th>
                  <th>Kategori</th>
                  <th>Status</th>
                  <th>Penilaian</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {filteredDestinations.map((destination) => (
                  <tr key={destination.id}>
                    <td>
                      <strong>{destination.name}</strong>
                      <small>{destination.address || 'Alamat belum diisi'}</small>
                    </td>
                    <td>{destination.category}</td>
                    <td>
                      <span
                        className={`admin-status ${
                          destination.is_active ? 'is-active' : 'is-inactive'
                        }`}
                      >
                        {destination.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td>
                      {Object.keys(destination.assessments || {}).length} kriteria
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-edit-button"
                          onClick={() => openEditForm(destination)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="admin-delete-button"
                          onClick={() => handleDelete(destination)}
                        >
                          Hapus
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
    </section>
  );
}
