import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'

export function PasswordInput({ label, error, className = '', ...props }) {
  const [show, setShow] = useState(false)

  return (
    <div className="space-y-1">
      <label className="text-sm font-medium">{label}</label>

      <div className="relative">
        <input
          {...props}
          type={show ? 'text' : 'password'}
          className={`
            w-full rounded-xl border px-4 py-3 pr-12
            outline-none transition
            focus:border-green-500
            dark:bg-gray-800
            ${error ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'}
            ${className}
          `}
        />

        <button
          type="button"
          aria-label={show ? 'Hide password' : 'Show password'}
          onClick={() => setShow((prev) => !prev)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}
