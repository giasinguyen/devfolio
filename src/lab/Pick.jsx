export default function Pick({ label, options, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.9375rem] font-semibold">{label}</span>
      <select className="field" value={value} onChange={(e) => onChange(e.target.value)}>
        {Object.entries(options).map(([id, o]) => <option key={id} value={id}>{o.label}</option>)}
      </select>
    </label>
  )
}
