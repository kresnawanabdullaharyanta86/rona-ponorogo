
import { Link } from 'react-router-dom';

export default function RecommendationResults({ results = [] }) {
  if (!results.length) {
    return (
      <p className="muted">
        Belum ada hasil rekomendasi. Silakan isi preferensi
        kriteria dan tekan tombol Hitung rekomendasi.
      </p>
    );
  }

  return (
    <div className="destination-grid">
      {results.map((item, index) => {
        const score = Number(item.score);
        const uncertainty = Number(item.uncertainty || 0);

        return (
          <article
            className="destination-card recommendation-card"
            key={item.destination_id}
          >
            {item.image_url ? (
              <img
                src={item.image_url}
                alt={item.destination_name}
                loading="lazy"
              />
            ) : (
              <div className="image-placeholder">
                Rona Ponorogo
              </div>
            )}

            <div className="destination-card__body">
              <p className="eyebrow">
                Peringkat #{item.rank || index + 1}
              </p>

              <h3>{item.destination_name}</h3>

              <p className="muted">
                {item.category || 'Destinasi wisata'}
              </p>

              <p>
                {item.short_description ||
                  item.address ||
                  'Informasi destinasi belum tersedia.'}
              </p>

              {item.address && (
                <p>
                  <strong>Lokasi:</strong> {item.address}
                </p>
              )}

              <div className="recommendation-card__score">
                <strong>Nilai ER</strong>
                <span>
                  {Number.isFinite(score)
                    ? score.toFixed(4)
                    : 'Belum tersedia'}
                </span>
              </div>

              <p className="muted">
                Tingkat ketidakpastian:{' '}
                {(uncertainty * 100).toFixed(2)}%
              </p>

              <Link to={`/wisata/${item.destination_id}`}>
                Lihat detail wisata →
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
