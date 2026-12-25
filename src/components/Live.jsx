// Marks a job that is current. The words carry the meaning, the pulse only draws the eye.
export default function Live({ children = 'Working now', className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span className="live-dot shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </span>
  )
}
