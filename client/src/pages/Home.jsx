import { Link } from 'react-router-dom';
import useAsync from '../hooks/useAsync.js';
import { getDestinations } from '../services/wisataService.js';
import DestinationGrid from '../components/wisata/DestinationGrid.jsx';
import Loading from '../components/common/Loading.jsx';

export default function Home() {
  const { data, loading, error } = useAsync(getDestinations, []);

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">Catatan perjalanan · Kabupaten Ponorogo</p>

          <h1>
            Yang dekat, kadang menyimpan <em>cerita paling jauh.</em>
          </h1>

          <p>
            Temukan sudut-sudut Ponorogo—dari lanskap alam sampai ruang
            budaya—dan pilih perjalanan yang terasa paling cocok denganmu.
          </p>

          <Link className="button" to="/jelajahi">
            Jelajahi destinasi <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <div className="hero-emblem" aria-hidden="true">
          <img src="/rona-logo.png" alt="" />
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Pilihan untuk memulai</p>
            <h2>Ruang untuk dijelajahi</h2>
          </div>

          <Link to="/jelajahi">Semua destinasi ↗</Link>
        </div>

        {loading ? (
          <Loading />
        ) : error ? (
          <p className="error">{error}</p>
        ) : (
          <DestinationGrid destinations={(data || []).slice(0, 3)} />
        )}
      </section>
    </>
  );
}
