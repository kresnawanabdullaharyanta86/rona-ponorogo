
import { useEffect, useState } from 'react';

import { getCriteria } from '../services/criteriaService';
import { getRecommendations } from '../services/recommendationService';

import CriteriaForm from '../components/rekomendasi/CriteriaForm';
import RecommendationResults from '../components/rekomendasi/RecommendationResults';

function CriteriaWeights({ weights = [] }) {
  if (!weights.length) {
    return (
      <section className="criteria-weight-section">
        <h3>Bobot Kriteria</h3>
        <p className="muted">
          Data bobot belum tersedia. Silakan hitung rekomendasi kembali.
        </p>
      </section>
    );
  }

  const totalWeight = weights.reduce(
    (total, item) => total + Number(item.final_weight || 0),
    0
  );

  return (
    <section className="criteria-weight-section">
      <h2>Bobot Kriteria Setelah Personalisasi</h2>

      <p className="muted">
        Bobot akhir dihitung berdasarkan bobot dasar dan preferensi
        yang kamu berikan.
      </p>

      <div className="criteria-weight-table-wrapper">
        <table className="criteria-weight-table">
          <thead>
            <tr>
              <th>Kriteria</th>
              <th>Bobot Dasar</th>
              <th>Preferensi</th>
              <th>Bobot Akhir</th>
            </tr>
          </thead>

          <tbody>
            {weights.map((item) => (
              <tr key={item.criterion_code}>
                <td>{item.criterion_name}</td>
                <td>
                  {(Number(item.base_weight) * 100).toFixed(2)}%
                </td>
                <td>
                  {Number(item.preference).toFixed(1)} / 5
                </td>
                <td>
                  <strong>
                    {(Number(item.final_weight || 0) * 100).toFixed(2)}%
                  </strong>
                </td>
              </tr>
            ))}
          </tbody>

          <tfoot>
            <tr>
              <th colSpan={3}>Total Bobot Akhir</th>
              <th>{(totalWeight * 100).toFixed(2)}%</th>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}

export default function Rekomendasi() {
  const [criteria, setCriteria] = useState([]);
  const [values, setValues] = useState({});
  const [results, setResults] = useState([]);
  const [criteriaWeights, setCriteriaWeights] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadCriteria() {
      try {
        setLoading(true);
        setError('');

        const response = await getCriteria();

        const items = Array.isArray(response)
          ? response
          : response?.criteria ||
            response?.data?.criteria ||
            response?.data ||
            [];

        if (!Array.isArray(items)) {
          throw new Error('Format data kriteria tidak valid.');
        }

        setCriteria(items);

        const initialValues = {};

        items.forEach((item) => {
          initialValues[item.code] = '3';
        });

        setValues(initialValues);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          err.message ||
          'Gagal mengambil data kriteria.'
        );
      } finally {
        setLoading(false);
      }
    }

    loadCriteria();
  }, []);

  function handleChange(code, value) {
    setValues((previous) => ({
      ...previous,
      [code]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    console.log('TOMBOL HITUNG DIKLIK');

    try {
      setSubmitting(true);
      setError('');

      setResults([]);
      setCriteriaWeights([]);

      const ratings = criteria.map((item) => ({
        criterion_code: item.code,
        value: Number(values[item.code]),
      }));

      console.log('MENGIRIM RATINGS:', ratings);

      const response = await getRecommendations({ ratings });

      console.log('RESPONS API:', response);
      console.log('DATA BOBOT:', response?.criteria_weights);

      setResults(response?.results || []);
      setCriteriaWeights(response?.criteria_weights || []);

    } catch (err) {
      console.error('ERROR REKOMENDASI:', err);

      setError(
        err.response?.data?.message ||
        err.message ||
        'Gagal menghitung rekomendasi wisata.'
      );

      setResults([]);
      setCriteriaWeights([]);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <section className="section narrow">
        <p className="muted">Memuat kriteria penilaian...</p>
      </section>
    );
  }

  return (
    <section className="section narrow">
      <span className="eyebrow">REKOMENDASI WISATA</span>

      <h1>Temukan Wisata yang Sesuai</h1>

      <p className="muted">
        Berikan nilai tingkat kepentingan untuk setiap kriteria.
        Sistem akan mengolah preferensimu menggunakan metode
        Evidential Reasoning (ER).
      </p>

      {error && (
        <div className="error">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <CriteriaForm
          criteria={criteria}
          values={values}
          onChange={handleChange}
        />

        <button
          type="submit"
          className="button"
          disabled={submitting || criteria.length === 0}
        >
          {submitting
            ? 'Menghitung Rekomendasi...'
            : 'Hitung Rekomendasi'}
        </button>
      </form>

      {results.length > 0 && (
        <>
          <CriteriaWeights weights={criteriaWeights} />

          <section className="section">
            <h2>Hasil Peringkat</h2>

            <p className="muted">
              Berikut destinasi wisata berdasarkan hasil
              perhitungan metode Evidential Reasoning.
            </p>

            <RecommendationResults results={results} />
          </section>
        </>
      )}
    </section>
  );
}
