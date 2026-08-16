export function AuthInput({ label, error, className = '', ...props }) {
  return (
    <div className="space-y-1">
      <label className="text-sm font-medium">{label}</label>

      <input
        {...props}
        className={`w-full rounded-xl border px-4 py-3 outline-none transition
        focus:border-green-500
        dark:bg-gray-800
        ${error ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'}
        ${className}`}
      />

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}
