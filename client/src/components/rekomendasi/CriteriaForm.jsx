export default function CriteriaForm({ criteria, values, onChange }) {
  return (
    <div className="criteria-list">
      {criteria.map(item => (
        <label className="field" key={item.id}>
          <span>
            {item.name} {item.weight != null ? `(bobot dasar ${Number(item.weight).toFixed(2)})` : ''}
          </span>
          <input
            type="number"
            min="0"
            max="5"
            step="0.1"
            required
            value={values[item.code] ?? 3}
            onChange={event => onChange(item.code, event.target.value)}
            placeholder="Tingkat kepentingan 0–5"
          />
          <small>0 = tidak diprioritaskan, 5 = sangat diprioritaskan.</small>
        </label>
      ))}
    </div>
  );
}
