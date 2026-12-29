import { Link } from 'react-router-dom';

export default function DestinationCard({ destination }) {
  return (
    <article className="destination-card">
      {destination.image_url
        ? <img src={destination.image_url} alt={destination.name} />
        : <div className="image-placeholder">Rona Ponorogo</div>}
      <div className="destination-card__body">
        <p className="eyebrow">{destination.category || 'Destinasi wisata'}</p>
        <h3>{destination.name}</h3>
        <p>{destination.short_description || destination.address || 'Informasi destinasi belum tersedia.'}</p>
        <Link to={`/wisata/${destination.id}`}>Lihat detail →</Link>
      </div>
    </article>
  );
}
