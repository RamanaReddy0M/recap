import { Link } from 'react-router-dom'

export function TopBar() {
  return (
    <Link
      to="/recordings"
      className="flex items-center hover:opacity-90 transition-opacity"
      aria-label="One2N Recap Home"
    >
      <img
        src="/logo.svg"
        alt="One2N Recap"
        className="h-7 w-auto"
      />
    </Link>
  )
}
