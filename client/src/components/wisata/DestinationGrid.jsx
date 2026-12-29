import DestinationCard from './DestinationCard.jsx';

export default function DestinationGrid({ destinations = [] }) {
  if (!destinations.length) return <p className="muted">Belum ada destinasi yang tersedia.</p>;
  return <div className="destination-grid">{destinations.map(item =>
    <DestinationCard key={item.id} destination={item} />
  )}</div>;
}
