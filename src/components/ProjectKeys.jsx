import { featured } from '../data/projects'
import Mark from './Mark'

// Same three keys as on the desk in the 3D scene.
export default function ProjectKeys({ value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="picker flex flex-wrap gap-2">
      {featured.map((p) => (
        <button key={p.slug} type="button" className="key" aria-pressed={value === p.slug} onClick={() => onChange(p.slug)}>
          <Mark slug={p.slug} />
          {p.name.replace(' Global', '')}
        </button>
      ))}
    </div>
  )
}
