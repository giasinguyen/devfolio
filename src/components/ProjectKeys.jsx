import { featured } from '../data/projects'
import Mark from './Mark'

// Same three keys as on the desk in the 3D scene.
export default function ProjectKeys({ value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="picker flex flex-wrap gap-2">
      {featured.map((p, i) => (
        <span key={p.slug} className="key-in inline-flex" style={{ '--at': `${560 + i * 90}ms` }}>
        <button type="button" className="key" aria-pressed={value === p.slug} onClick={() => onChange(p.slug)}>
          <Mark slug={p.slug} />
          {p.name.replace(' Global', '')}
        </button>
        </span>
      ))}
    </div>
  )
}
