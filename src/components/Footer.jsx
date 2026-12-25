import { profile } from '../data/profile'

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="wrap flex flex-col gap-3 py-8 text-[0.9375rem] text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          <span className="font-semibold text-ink">{profile.name}</span>, {profile.title}
        </p>
        <ul className="flex flex-wrap gap-x-5">
          <li><a className="inline-flex min-h-11 items-center hover:text-ink hover:underline" href={`mailto:${profile.email}`}>Email</a></li>
          <li><a className="inline-flex min-h-11 items-center hover:text-ink hover:underline" href={profile.github}>GitHub</a></li>
          <li><a className="inline-flex min-h-11 items-center hover:text-ink hover:underline" href={profile.linkedin}>LinkedIn</a></li>
        </ul>
      </div>
    </footer>
  )
}
