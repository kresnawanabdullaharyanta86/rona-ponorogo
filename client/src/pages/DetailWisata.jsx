import { Link, useParams } from 'react-router-dom';
import useAsync from '../hooks/useAsync.js';
import { getDestinationById } from '../services/wisataService.js';
import Loading from '../components/common/Loading.jsx';

function InfoCard({ icon, title, value }) {
  return (
    <div className="detail-info-card">
      <span className="detail-info-icon">{icon}</span>
      <div>
        <strong>{title}</strong>
        <p>{value || 'Belum tersedia atau belum terverifikasi.'}</p>
      </div>
    </div>
  );
}

export default function DetailWisata() {
  const { id } = useParams();

  const { data, loading, error } = useAsync(
    () => getDestinationById(id),
    [id]
  );

  if (loading) return <Loading />;

  if (error) {
    return (
      <section className="section">
        <p className="error">Gagal memuat detail wisata: {error}</p>
        <Link to="/jelajahi">Kembali ke Jelajahi</Link>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="section">
        <p>Destinasi tidak ditemukan.</p>
        <Link to="/jelajahi">Kembali ke Jelajahi</Link>
      </section>
    );
  }

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${data.name}, ${data.address || 'Ponorogo, Jawa Timur'}`
  )}`;

  const updatedAt = data.information_updated_at
    ? new Date(data.information_updated_at).toLocaleDateString(
        'id-ID',
        {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }
      )
    : null;

  const sourceIsUrl =
    typeof data.information_source === 'string' &&
    /^https?:\/\//i.test(data.information_source);

  return (
    <section className="detail-page">
      <article className="detail">
        <div className="detail-hero">
          {data.image_url ? (
            <img
              src={data.image_url}
              alt={`Pemandangan ${data.name}`}
              className="detail-cover"
              loading="eager"
              fetchPriority="high"
            />
          ) : (
            <div className="detail-cover-placeholder" />
          )}

          <div className="detail-hero-overlay" />

          <div className="detail-hero-content">
            <p className="eyebrow">
              {data.category || 'DESTINASI WISATA PONOROGO'}
            </p>

            <h1>{data.name}</h1>

            {data.short_description && (
              <p className="detail-hero-description">
                {data.short_description}
              </p>
            )}

            <div className="detail-hero-address">
              <span>📍</span>
              <p>{data.address || 'Alamat belum tersedia.'}</p>
            </div>
          </div>
        </div>

        <div className="detail-content">
          <div className="detail-divider" />

          <section className="detail-section">
            <p className="eyebrow">MENGENAL TEMPAT INI</p>
            <h2>Tentang destinasi</h2>

            <p className="detail-description">
              {data.description ||
                'Deskripsi destinasi belum tersedia.'}
            </p>
          </section>

          <section className="detail-section">
            <p className="eyebrow">INFORMASI WISATA</p>
            <h2>Sebelum berkunjung</h2>

            <InfoCard
              icon="🎟️"
              title="Harga tiket masuk"
              value={data.ticket_price}
            />

            <InfoCard
              icon="🕒"
              title="Jam operasional"
              value={data.opening_hours}
            />

            <InfoCard
              icon="🏕️"
              title="Fasilitas wisata"
              value={data.facilities}
            />

            <InfoCard
              icon="🥾"
              title="Aktivitas wisata"
              value={data.activities}
            />

            <InfoCard
              icon="📍"
              title="Alamat"
              value={data.address}
            />
          </section>

          <section className="detail-section">
            <p className="eyebrow">INFORMASI LOKASI</p>
            <h2>Temukan lokasinya</h2>

            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="button detail-map-button"
            >
              Buka di Google Maps &rarr;
            </a>
          </section>

          <div className="detail-note">
            <strong>Sumber informasi Rona</strong>

            <p>
              {data.information_source
                ? sourceIsUrl
                  ? 'Informasi destinasi merujuk pada sumber berikut.'
                  : data.information_source
                : 'Sumber informasi destinasi belum dicantumkan.'}
            </p>

            {sourceIsUrl && (
              <a
                href={data.information_source}
                target="_blank"
                rel="noreferrer"
              >
                Lihat sumber informasi &rarr;
              </a>
            )}

            <p>
              Dicatat di Rona pada: {updatedAt || 'Belum tercatat'}
            </p>

            <p>
              Informasi yang belum tersedia tidak dianggap sebagai
              informasi terverifikasi. Harga tiket dan jam operasional
              dapat berubah sesuai kebijakan pengelola.
            </p>
          </div>
        </div>
      </article>
    </section>
  );
}




