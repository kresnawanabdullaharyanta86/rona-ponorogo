
import { useMemo, useState } from 'react';
import useAsync from '../hooks/useAsync.js';
import { getDestinations } from '../services/wisataService.js';
import DestinationGrid from '../components/wisata/DestinationGrid.jsx';
import Loading from '../components/common/Loading.jsx';

export default function Explore() {
  const { data, loading, error } = useAsync(getDestinations, []);
  const [keyword, setKeyword] = useState('');

  // Pastikan data selalu berupa array sebelum menjalankan filter.
  const destinations = Array.isArray(data) ? data : [];

  const filtered = useMemo(() => {
    const search = keyword.trim().toLowerCase();

    if (!search) return destinations;

    return destinations.filter((item) =>
      (item.name || '').toLowerCase().includes(search) ||
      (item.category || '').toLowerCase().includes(search) ||
      (item.address || '').toLowerCase().includes(search)
    );
  }, [destinations, keyword]);

  return (
    <section className="section">
      <p className="eyebrow">INDEKS PERJALANAN · PONOROGO</p>

      <h1>Temukan Wisata Ponorogo.</h1>

      <p className="muted">
        Jelajahi berbagai destinasi wisata dan temukan tempat
        yang sesuai dengan rencana perjalananmu.
      </p>

      <input
        className="search-input"
        type="search"
        value={keyword}
        onChange={(event) => setKeyword(event.target.value)}
        placeholder="Cari nama, kategori, atau lokasi wisata..."
      />

      {loading ? (
        <Loading />
      ) : error ? (
        <p className="error">
          Gagal memuat destinasi: {error}
        </p>
      ) : (
        <>
          <p className="muted">
            {keyword
              ? `${filtered.length} destinasi ditemukan`
              : `${destinations.length} destinasi tersedia`}
          </p>

          <DestinationGrid destinations={filtered} />
        </>
      )}
    </section>
  );
}
