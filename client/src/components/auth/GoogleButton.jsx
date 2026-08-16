export function GoogleButton({ onClick, loading = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="
        flex
        w-full
        items-center
        justify-center
        gap-3
        rounded-xl
        border
        border-gray-300
        py-3
        transition
        hover:bg-gray-50
        disabled:cursor-not-allowed
        disabled:opacity-50
        dark:border-gray-700
        dark:hover:bg-gray-800
      "
    >
      <img
        src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
        alt="Google"
        className="h-5 w-5"
      />

      {loading ? 'Signing in...' : 'Continue with Google'}
    </button>
  )
}
