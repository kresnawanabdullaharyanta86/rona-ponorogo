import { Link } from 'react-router-dom';
export default function NotFound() {
  return <section className="section"><h1>Halaman tidak ditemukan</h1><Link to="/">Kembali ke beranda</Link></section>;
}
