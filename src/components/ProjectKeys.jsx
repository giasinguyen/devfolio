import { featured } from '../data/projects'

// Same three keys as on the desk in the 3D scene.
export default function ProjectKeys({ value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {featured.map((p) => (
        <button key={p.slug} type="button" className="key" aria-pressed={value === p.slug} onClick={() => onChange(p.slug)}>
          <img src={p.logo} alt="" width="22" height="22" className="rounded-[5px]" />
          {p.name}
        </button>
      ))}
    </div>
  )
}
