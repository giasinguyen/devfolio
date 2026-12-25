// Marks a job that is current. It is the only solid pill on the site, so it reads as a status and not as a button.
export default function Live({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-orange py-1 pl-2.5 pr-3 text-sm font-semibold leading-5 text-white ${className}`}>
      <span className="live-dot shrink-0" aria-hidden="true" />
      Active now
    </span>
  )
}
