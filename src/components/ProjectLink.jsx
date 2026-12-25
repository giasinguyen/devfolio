import { Link } from 'react-router-dom'
import { useOpenProject } from './useOpenProject'

// A normal link. In browsers with view transitions, the project picture travels to the new page.
export default function ProjectLink({ slug, children, ...rest }) {
  const open = useOpenProject()
  const onClick = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    open(slug)
  }
  return <Link to={`/work/${slug}`} onClick={onClick} {...rest}>{children}</Link>
}
