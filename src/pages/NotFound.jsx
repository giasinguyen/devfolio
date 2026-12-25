import { Link } from 'react-router-dom'
import { usePageMeta } from '../components/usePageMeta'

export default function NotFound() {
  usePageMeta('Page not found — Nguyễn Trần Gia Sĩ')
  return (
    <div className="wrap py-28">
      <h1 className="h-section">This page does not exist</h1>
      <p className="mt-4 text-lg text-muted">The address may have changed when the site was rebuilt.</p>
      <Link to="/#work" className="btn mt-8">See my projects</Link>
    </div>
  )
}
