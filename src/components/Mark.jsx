// Project marks traced from the real logos into one colour. They take the text colour around them.
export default function Mark({ slug, size = 22, className = '' }) {
  const url = `url(/media/marks/${slug}.svg)`
  return (
    <span
      aria-hidden="true"
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{ width: size, height: size, mask: `${url} center / contain no-repeat`, WebkitMask: `${url} center / contain no-repeat` }}
    />
  )
}
