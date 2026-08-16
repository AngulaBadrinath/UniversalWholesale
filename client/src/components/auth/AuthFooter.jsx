import { Link } from 'react-router-dom'

export function AuthFooter({ text, linkText, link, to }) {
  return (
    <div className="mt-6 text-center text-sm">
      {text}{' '}
      <Link to={to || link} className="font-medium text-green-600 hover:underline">
        {linkText}
      </Link>
    </div>
  )
}
