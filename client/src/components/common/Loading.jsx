export default function Loading({ label = 'Memuat data...' }) {
  return <p className="muted" role="status">{label}</p>;
}
